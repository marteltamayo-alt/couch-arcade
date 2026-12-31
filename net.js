// Connects phones to the big screen, browser to browser (WebRTC through PeerJS).
// PeerJS's free public service only introduces the two devices; game data goes directly between them.
// Everyone keeps one small "presence" object; the game reads all of them through peers()/onPeers().
// There are two lanes. The sure lane: everything arrives, in order. The quick lane: only the newest counts, so on poor Wi-Fi
// a lost message never holds up the ones behind it. Anything that moves takes the quick lane, and the sure one once it rests.
(globalThis.MV ||= {}).net = 5;
const Net = (() => {
  const PREFIX = 'couch-arcade-v1-', STALE = 6000, MAX = 14, now = () => performance.now();
  let peer = null, mode = null, code = '', id = 'me', mine = {}, up = false, tries = 0;
  let timer = 0, lastSend = 0, sendT = 0, everJoined = false, run = 0, view = null;
  const conns = new Map(), peerFns = [], upFns = [], aimFns = [], quickFns = [], seqs = [0, 0, 0, 0, 0, 0, 0, 0];
  let note = () => {}, onNewCode = () => {};

  const peers = () => [{ peer: id, sameTab: true, presence: mine }, ...[...conns.values()].filter(c => c.data).map(c => ({ peer: c.key, sameTab: false, presence: c.data }))];
  const tell = () => { const p = peers(); peerFns.forEach(f => f({ peers: p })); };
  const setUp = v => { if (up !== v) { up = v; upFns.forEach(f => f(v)); } };
  const sendTo = (c, m) => { try { if (c.link.open) { c.link.send(m); c.said = now(); } } catch {} }, first = () => mode === 'join' ? [...conns.values()][0] : null;

  /* ---------- the sure lane ---------- */
  // Only what changed goes out, also deep inside: { x: { t: 9 } } means "x.t is 9 now", and null means "gone".
  const isO = v => v && typeof v === 'object' && !Array.isArray(v);
  const diff = (a, b) => { let u; for (const k in b) { const p = a[k], q = b[k]; if (isO(p) && isO(q)) { const d = diff(p, q); if (d) (u ||= {})[k] = d; } else if (p !== q && JSON.stringify(p) !== JSON.stringify(q)) (u ||= {})[k] = q; } for (const k in a) if (!(k in b)) (u ||= {})[k] = null; return u; };
  const merge = (a, u) => { const o = { ...a }; for (const k of Object.keys(u)) if (u[k] === null) delete o[k]; else o[k] = isO(u[k]) && isO(o[k]) ? merge(o[k], u[k]) : u[k]; return o; };
  // An older page only understands whole values
  const flat = (a, b) => { let u; for (const k in b) if (JSON.stringify(a[k]) !== JSON.stringify(b[k])) (u ||= {})[k] = b[k]; for (const k in a) if (!(k in b)) (u ||= {})[k] = null; return u; };
  // Each phone gets its own view of the state, so nobody is sent what only the others need
  const seenBy = c => JSON.parse(JSON.stringify(view ? view(mine, c.data) : mine));
  const full = c => { c.was = seenBy(c); sendTo(c, { d: c.was, n: 2 }); };
  const flush = () => {
    sendT = 0; lastSend = now(); let late = false;
    for (const c of conns.values()) {
      if (!c.link.open) continue; if ((c.link.dataChannel?.bufferedAmount || 0) > 700) { late = true; continue; } // it is behind: the next message then carries the newest state, not a queue of old ones
      if (!c.news || !c.was) { full(c); continue; }
      const v = seenBy(c), u = (c.news > 1 ? diff : flat)(c.was, v); if (u) { c.was = v; sendTo(c, { u }); }
    } if (late) sendT ||= setTimeout(flush, 25);
  };
  // Straight away if it can: timers run late on a phone that saves power
  const queue = () => { if (sendT) return; const wait = 9 - (now() - lastSend); if (wait > .5) sendT = setTimeout(flush, wait); else { sendT = 1; Promise.resolve().then(flush); } };

  /* ---------- the quick lane ---------- */
  // Two kinds of message: moments of aiming (long numbers, see aim.js) and small whole numbers [kind, number of the message, values...].
  // The phone times a round trip now and then, which also proves that the lane works. Until then, and if it stops, everything takes the sure lane.
  const older = (a, b) => Number.isFinite(a) && Number.isFinite(b) && ((b - a) & 32767) > 0 && ((b - a) & 32767) < 16384;
  function lane(c) {
    try {
      const d = c.link.peerConnection.createDataChannel('aim', { negotiated: true, id: 77, ordered: false, maxRetransmits: 0 }); d.binaryType = 'arraybuffer'; c.fast = d; c.ping = c.pong = -1e9; c.last = {}; d.onopen = () => { if (mode === 'join') ping(c, now(), 0); };
      d.onmessage = e => {
        if (conns.get(c.key) !== c || !e.data?.byteLength) return; c.seen = now();
        if (e.data.byteLength % 8) { if (e.data.byteLength % 2) return; const [k, n, ...v] = new Int16Array(e.data); if (older(n, c.last[k]) || n === c.last[k]) return; c.last[k] = n; if (mode === 'join' || c.data) quickFns.forEach(f => f(c.data?.pid, k, v, n)); return; }
        const m = new Float64Array(e.data);
        if (m.length === 1) { if (mode === 'host') { try { d.send(m); } catch {} } else { const t = now(), ms = t - m[0]; if (ms >= 0 && ms < 5000) { c.pong = t; c.low = Math.min(ms, (c.low ?? ms) + 1); c.loss = (c.loss || 0) * .9 + Math.min(3, c.out - 1) * .1; c.out = 0; sure(c, t); } } }
        else if (mode === 'host' && c.data) aimFns.forEach(f => f(c.data.pid, [...m]));
      };
    } catch {}
  }
  const works = (c, t) => t - c.pong < 1500, sure = (c, t) => { const v = works(c, t) ? 1 : 0; if ((mine.fl || 0) !== v) { mine = { ...mine, fl: v }; queue(); } };
  const ping = (c, t, gap = 300) => { const d = c.fast; if (d && d.readyState === 'open' && t - c.ping > gap) { c.ping = t; c.out = (c.out || 0) + 1; try { d.send(new Float64Array([t])); } catch {} } };
  const small = (d, k, v) => { const a = [k, seqs[k], ...v]; if (a.length % 4 === 0) a.push(0); d.send(new Int16Array(a)); }, count = k => { seqs[k] = seqs[k] + 1 & 32767; };
  const send = (d, f) => { try { if (d.readyState === 'open' && !(d.bufferedAmount > 500)) f(); } catch {} };
  // Says whether the big screen is sure to get it; if not, it has to go the usual way as well.
  // A shot carries two numbers more, and goes three times: a lost one would come much too late.
  function aim(q, shot) {
    const c = first(), d = c?.fast; if (!d || d.readyState !== 'open' || shot && !(c.news > 1)) return false; const t = now(), m = new Float64Array([...q, (c.low || 0) / 2, ...(shot || [])]), go = () => send(d, () => d.send(m));
    ping(c, t); go(); if (shot) { setTimeout(go, 28); setTimeout(go, 70); } return works(c, t);
  }
  // How often moves go out: 60 times a second on good Wi-Fi, 40 if messages get lost or take long, 20 if they take very long. A weak connection copes better with fewer.
  const pace = c => c.low > 120 ? 50 : c.low > 45 || c.loss > .03 ? 24 : 14;
  // Where a thumb, a student, a racket or a wheel is.
  // hot = 1: a big move, which goes at once. hot = 2: a button or a swing, which goes at once and twice more in case it gets lost. Says the same as aim().
  const held = {};
  function quick(k, v, hot = 0) {
    const c = first(), d = c?.fast; if (!d || d.readyState !== 'open' || !(c.news > 1)) return false; const t = now(), h = held[k] ||= { at: -1e9, tm: 0, more: 0 }, gap = pace(c);
    const go = () => { clearTimeout(h.tm); h.tm = 0; h.at = now(); count(k); send(d, () => small(d, k, h.v)); if (h.more > 0) { h.more--; h.tm = setTimeout(go, Math.max(28, gap)); } };
    h.v = v; ping(c, t); if (hot > 1) h.more = 2; if (hot > 1 || t - h.at >= (hot ? 12 : gap - 2)) go(); else h.tm ||= setTimeout(go, gap - (t - h.at)); return works(c, t);
  }
  // From the big screen to every phone whose quick lane works
  function places(k, v) { count(k); for (const c of conns.values()) if (c.fast && c.news > 1 && c.data?.fl) send(c.fast, () => small(c.fast, k, v)); }

  /* ---------- coming and going ---------- */
  const drop = c => { if (conns.get(c.key) === c) { conns.delete(c.key); if (mode === 'join') { mine = { ...mine, fl: 0 }; beat.t = Math.min(beat.t || 0, now() - 2600); } tell(); if (mode === 'join') setUp(false); } try { c.link.close(); } catch {} };

  function wire(link, key) {
    const c = { link, key, data: null, seen: now(), said: 0 };
    link.on('open', () => {
      if (mode === 'host' && conns.size >= MAX || mode === 'join' && conns.get(key)?.link.open) return link.close(); // full, or a second try that came through late
      c.seen = now(); conns.set(key, c); full(c); lane(c);
      if (mode === 'join') { everJoined = true; setUp(true); }
    });
    link.on('data', m => {
      c.seen = now();
      if (conns.get(key) !== c || !m) return;
      if (isO(m.u) && c.data) { c.data = merge(c.data, m.u); return tell(); }
      if (typeof m.d !== 'object' || !m.d) return;
      const fresh = !c.data; c.data = m.d; if (m.n) c.news = +m.n || 1; // the other side understands messages with only the changes
      // the same phone coming back on a new connection replaces its old one
      if (mode === 'host' && m.d.pid) for (const o of [...conns.values()]) if (o !== c && o.data && o.data.pid === m.d.pid) drop(o);
      tell(); if (fresh) queue(); // now it is known who this is, so it can get its own view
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

  const opts = () => ({ debug: 0, ...(self.PEER_OPTS || {}) }), need = async () => { if (!self.Peer && self.getPeer) await self.getPeer(); };
  // While a player is still typing their name, the phone already gets its line to the connection service
  let spare = null;
  async function warm() {
    try { await need(); } catch { return; } if (mode || spare || !self.Peer) return;
    const p = spare = new Peer(opts()), off = () => { if (spare === p) { spare = null; try { p.destroy(); } catch {} } }; p.on('error', off); p.on('disconnected', off);
  }
  async function open() {
    const r = ++run, live = () => r === run, again = ms => setTimeout(() => { if (live()) open(); }, ms);
    if (peer) { try { peer.destroy(); } catch {} }
    conns.clear();
    try { await need(); } catch { if (live()) { note('offline'); again(3000); } return; } if (!live()) return;
    const old = spare; spare = null; if (mode === 'host') { try { old?.destroy(); } catch {} } peer = mode === 'host' ? new Peer(PREFIX + code, opts()) : old && !old.destroyed ? old : new Peer(opts());
    const ready = v => { if (!live()) return; id = v; tries = 0; if (mode === 'host') { setUp(true); tell(); } else dial(); }; peer.on('open', ready); if (peer.open) ready(peer.id);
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
    const n = now();
    for (const c of [...conns.values()]) { if (n - c.seen > STALE) drop(c); else { if (n - c.said > 900) sendTo(c, { b: 1 }); if (mode === 'join') { ping(c, n); if (c.fast) sure(c, n); } } }
    if (mode === 'join' && !conns.size && peer && peer.open && n - (beat.t || 0) > 3000) { beat.t = n; dial(); }
  }
  function begin(m, c) { stop(); mode = m; code = c; everJoined = false; tries = 0; beat.t = now(); open(); timer = setInterval(beat, 1000); }
  function stop() { run++; clearInterval(timer); mode = null; for (const c of conns.values()) { try { c.link.close(); } catch {} } conns.clear(); if (peer) { try { peer.destroy(); } catch {} } peer = null; id = 'me'; setUp(false); tell(); }
  // A phone that was locked, or lost its Wi-Fi for a moment, checks at once whether the link is still alive instead of waiting to find out
  function back() {
    if (mode !== 'join' || !peer || document.hidden) return; if (peer.disconnected && !peer.destroyed) { try { peer.reconnect(); } catch {} }
    const c = first(), t = now(); if (!c) { beat.t = Math.min(beat.t || 0, t - 2600); return; } if (t - c.seen < 1500) return; c.seen = Math.max(c.seen, t - STALE + 2600); sendTo(c, { b: 1 }); ping(c, t, 0);
  }

  addEventListener('pagehide', () => { for (const c of conns.values()) { try { c.link.close(); } catch {} } });
  addEventListener('pageshow', e => { if (e.persisted) location.reload(); });
  addEventListener('online', back); self.document?.addEventListener?.('visibilitychange', back);

  return {
    host: (c, fn) => { onNewCode = fn; begin('host', c); },
    join: c => begin('join', c), warm,
    leave: stop,
    onNote: f => { note = f; },
    async presence(p) { mine = { ...mine }; for (const k in p) { if (p[k] === null) delete mine[k]; else mine[k] = p[k]; } queue(); },
    peers,
    aim, onAim: f => { aimFns.push(f); },
    quick, places, onQuick: f => { quickFns.push(f); }, older, seqs: () => seqs.slice(0, 5),
    view: f => { view = f; },
    // The quickest round trip lately, in ms: a busy computer answers late now and then, a slow connection every time
    delay: () => first()?.low || 0,
    onPeers: f => { peerFns.push(f); tell(); },
    onConnection: f => { upFns.push(f); f(up); }
  };
})();
