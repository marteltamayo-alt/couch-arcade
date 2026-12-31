// From hand to crosshair. On the phone, steady() works out where the hand means to point.
// On the big screen, follow() works out where to draw that: a touch ahead of the last message, so the crosshair keeps up with the hand.
(globalThis.MV ||= {}).aim = 2;
const Aim = (() => {
  const TAU = Math.PI * 2, D = Math.PI / 180, hyp = Math.hypot, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), wrap = a => ((a + 180) % 360 + 360) % 360 - 180;
  const ramp = (v, a, b) => { const u = clamp((v - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); }, ease = (ms, tau) => 1 - Math.exp(-ms / tau), dot = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2];

  /* ---------- on the phone ---------- */
  // Calm while the hand rests, glued to it while it moves. In: yaw and pitch in degrees, when (ms), and the turning speed if the gyroscope gave one.
  // Out: y and p where it points, vy and vp how fast that changes a second, ay and ap how fast that changes, s the speed of a real move, t when.
  function steady() {
    let t = 0, T = 1000 / 60, late = 0, miss = 0, on = false, oy = 0, op = 0, wy = 0, wp = 0, uy = 0, up = 0, ly = 0, lp = 0, ry = 0, rp = 0, shake = 1.5, path = [];
    const o = { y: 0, p: 0, vy: 0, vp: 0, ay: 0, ap: 0, s: 0, raw: 0, t: 0 };
    const set = (yaw, pit, at) => { on = true; t = at; oy = yaw; op = pit; late = miss = wy = wp = uy = up = ly = lp = ry = rp = 0; path = []; return Object.assign(o, { y: yaw, p: pit, vy: 0, vp: 0, ay: 0, ap: 0, s: 0, raw: 0, t }); };
    return { set, get beat() { return T; }, add(yaw, pit, at, rate) {
      if (!on) return set(yaw, pit, at);
      if (yaw === oy && pit === op && !rate && miss < 3) { miss++; return null; } // the same reading twice is no news
      // The sensor ticks evenly, but the page hears of it a little sooner or later. So count the ticks, and only lean on the clock.
      let n = 1 + miss; miss = 0; if (at - t > (n + .6) * T) { if (++late > 1) { n = Math.round((at - t) / T); late = 0; } } else late = 0;
      const e = at - (t + n * T); if (Math.abs(e) > 70 || n > 12) return set(yaw, pit, at);
      t += n * T + e * (e < 0 ? .25 : .05); T = clamp(T + e * (e < 0 ? .004 : .0008) / n, 8, 40); const ms = n * T, dt = ms / 1000;
      const vy = rate ? rate[0] : wrap(yaw - oy) / dt, vp = rate ? rate[1] : (pit - op) / dt; oy = yaw; op = pit;
      // A tremble is quick but gets nowhere. How much this hand trembles is learnt while it rests, so a shaky hand gets a calm crosshair and a steady hand a quick one.
      if (hyp(vy - wy, vp - wp) > 30000 * dt) return set(yaw, pit, at); // no hand is that quick: the sensor jumped, so just go there
      uy += (vy - uy) * ease(ms, 38); up += (vp - up) * ease(ms, 38); path.push([yaw, pit, t]); while (path.length > 2 && t - path[1][2] >= 160) path.shift();
      const [y0, p0, t0] = path[0], far = t > t0 ? hyp(wrap(yaw - y0), pit - p0) / (t - t0) * 1000 : 0; if (far < 3.2) shake += (Math.min(hyp(vy - uy, vp - up), 20) - shake) * Math.min(1, dt * 1.6);
      const s = Math.max(0, far - shake * .6, hyp(vy, vp) - Math.max(3, shake * 3.6)), g = ramp(s, 0, 5), k = ease(ms, 1000 / TAU / Math.min(3, .3 + s * .78));
      // Ride along with the turning speed, and let the angle itself pull it straight
      o.y = wrap(o.y + vy * g * dt); o.p += vp * g * dt; o.y = wrap(o.y + wrap(yaw - o.y) * k); o.p += (pit - o.p) * k;
      // Angles alone give a rougher speed than the gyroscope does, so then lean on it a little less
      const c = ease(ms, rate ? 60 : 100), f = rate ? 1 : .8, u = g * f; ry += ((vy - wy) / dt - ry) * c; rp += ((vp - wp) / dt - rp) * c; wy = vy; wp = vp; ly += (vy - ly) * ease(ms, 29); lp += (vp - lp) * ease(ms, 29);
      o.vy = (ly + ry * f * .0225) * u; o.vp = (lp + rp * f * .0225) * u; o.ay = ry * f * u; o.ap = rp * f * u; o.s = s; o.raw = hyp(vy, vp); o.t = t; return o;
    } };
  }
  // The gyroscope gives the turning speed itself, far cleaner than comparing angles. Phones disagree on which axis is which,
  // so both ways are checked against the angles first, and it stays out of it until one of them fits.
  function gyro() {
    let L = null, was = null, old = null, a = 0, b = 0, n = 0, use = 0; const way = [v => v, v => [v[1], v[2], v[0]], v => v];
    return { get use() { return use; }, hear(r) { if (r && [r.alpha, r.beta, r.gamma].every(Number.isFinite)) L = [r.alpha, r.beta, r.gamma]; },
      // R: the phone's own x, y and z axes in the room. Gives degrees a second to the right and up, or null.
      read(R, dt) {
        const m = L, o = old, w = was; L = null; old = R; was = m; if (!m) return null;
        if (o && w && dt > 0) { const t = [[1, 2], [2, 0], [0, 1]].map(([i, j]) => (dot(o[j], R[i]) - dot(o[i], R[j])) / 2 / dt / D), l = hyp(...t); if (l > 12 && l < 900) { const mid = m.map((v, i) => (v + w[i]) / 2), off = k => { const q = way[k](mid); return hyp(t[0] - q[0], t[1] - q[1], t[2] - q[2]) / l; }; a = a * .96 + off(2); b = b * .96 + off(1); n = n * .96 + 1; if (n > 5) use = Math.min(a, b) / n < .45 ? a <= b ? 2 : 1 : 0; } }
        if (!use) return null; const [x, , z] = way[use](m), h = R[1], d = [0, 1, 2].map(i => x * R[2][i] - z * R[0][i]), q = h[0] * h[0] + h[1] * h[1]; if (q < .02) return null;
        return [(h[1] * d[0] - h[0] * d[1]) / q, d[2] / Math.sqrt(q)];
      } };
  }

  /* ---------- on the big screen ---------- */
  // q: [when on the phone's clock, x, y, their speeds a second, how fast those change, how long a message takes]. Screen units, -1 to 1.
  // How far ahead to look, in ms. LEAD: about what the sensor, the page and the screen themselves take. Up to SURE it goes all the way; past that it slows to a stop.
  const LEAD = 21, SURE = 62, MORE = 55;
  function follow() {
    let L = null, off = 0, ex = 0, ey = 0, et = 0, seen = -1e9, pin = null, go = null, every = 20, spotT = -1e9, far = 0;
    const MOST = [0, 1.6, 1.6, 40, 40, 400, 400], good = q => Array.isArray(q) && q.length > 6 && q.slice(0, 7).every(Number.isFinite), tame = q => q.slice(0, 8).map((v, i) => MOST[i] ? clamp(v, -MOST[i], MOST[i]) : v), edge = q => [clamp(q[0], -1, 1), clamp(q[1], -1, 1)];
    const ahead = (q, now) => { const H = Math.max(0, now - off - q[0] + LEAD + clamp(L[7] || 3, 0, 40)), h = (H < SURE ? H : SURE + MORE * (1 - Math.exp((SURE - H) / MORE))) / 1000, k = Math.min(h, .08) ** 2 / 2; return [q[1] + q[3] * h + q[5] * k, q[2] + q[4] * h + q[6] * k]; };
    const shown = now => { if (L) { const g = ahead(L, now), k = Math.exp(-Math.max(0, now - et) / 24); return [g[0] + ex * k, g[1] + ey * k]; } if (!go) return null; const u = clamp((now - go.t) / go.ms, 0, 1); return go.a.map((v, i) => v + (go.b[i] - v) * u); };
    const bend = (now, q) => { const g = ahead(L, now); ex = q[0] - g[0]; ey = q[1] - g[1]; et = now; }; // from there, glide to where it should be
    return {
      // A moment of aiming, heard at r
      add(q, r) {
        if (!good(q)) return; const back = L ? L[0] - q[0] : -1; if (back >= 0 && back < 1500) return; // older than what is known
        const d = r - q[0]; far = d - off > 150 ? far + 1 : 0; // the two clocks moved apart, as after a phone has slept
        const fresh = !L || Math.abs(d - off) > 1500 || far > 20, at = (fresh ? go || far : q[0] - L[0] > 28) && r - seen < 60 ? shown(r) : null; off = fresh ? d : off + (d - off) * (d < off ? .5 : .003); L = tame(q); go = null; if (fresh) ex = ey = 0; if (at) bend(r, at);
      },
      // Only a place, no speed (a finger sliding, or an older phone): glide over in the time the next one takes to come
      spot(x, y, now) { if (![x, y].every(Number.isFinite)) return; const a = shown(now) || [x, y], gap = now - spotT; spotT = now; if (gap < 150) every += (Math.max(8, gap) - every) * .2; L = pin = null; go = { a, b: [x, y], t: now, ms: Math.min(70, every * 1.2) }; },
      // A shot. The tap itself nudges the phone, so q is the aim from just before it, and the shot goes where that would have led by now.
      // If the hand was resting, the crosshair stays right there for a blink too.
      shot(q, now, ms = 90) { if (!good(q)) return null; q = tame(q); if (!L) this.add(q, now); const p = edge(ahead(q, now)); if (hyp(q[3], q[4]) < .4) pin = { q, end: now + ms }; return p; },
      at(now) { let q = null; if (pin) { q = ahead(pin.q, now); if (now >= pin.end) { pin = null; bend(now, q); q = null; } } q ||= shown(now); seen = now; return q && edge(q); }
    };
  }
  return { steady, gyro, follow, wrap };
})();
// The set-up screen of a pointing game: targets to aim at on the big screen. L: [{ p, cb: [step, target, score], ax, ay }]
Aim.targets = ({ W, H, TAU, clamp, COL, label, calm }) => (c, s, L, full) => {
  const INK = '#1d1a16', SUN = '#ffc917';
  if (full) { c.fillStyle = '#1d1a16b8'; c.fillRect(-W, -H, W * 3, H * 3); } const T = new Map(), P5 = [[0, 0], [-.8, -.72], [.8, -.72], [.8, .72], [-.8, .72]], P6 = [[-.45, -.35], [.5, .32], [.55, -.5], [-.55, .45], [0, -.08]], X = v => (v + 1) / 2 * W, Y = v => (v + 1) / 2 * H, col = q => COL[q.p.ci][0];
  const disc = (x, y, L) => { for (const [r, f] of L) { c.fillStyle = f; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); } }, pie = (x, y, r) => { disc(x, y, [[r * 1.12, INK], [r, '#c98146'], [r * .84, '#fff8ee'], [r * .3, INK], [r * .24, '#ff5a5a']]); c.fillStyle = '#e0a05a'; for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; c.beginPath(); c.arc(x + Math.cos(a) * r * .92, y + Math.sin(a) * r * .92, r * .1, 0, TAU); c.fill(); } };
  const m = s.marks ||= []; for (const q of L) { const [k, i] = q.cb; if (k !== 3) q.p.cs = 0; if ((k === 3 || k === 4) && q.p.cs !== undefined && i !== q.p.cs && !(k === 4 && !q.p.cs)) m.push({ x: X(q.ax), y: Y(q.ay), l: 1.4, c: col(q) }); if (k === 3) q.p.cs = i; if (k === 2 || k === 3) { const key = k + '/' + i; if (!T.has(key)) T.set(key, []); T.get(key).push(q); } }
  for (const [key, qs] of T) { const [k, i] = key.split('/').map(Number), [u, v] = (k === 2 ? P5 : P6)[i], x = X(u), y = Y(v), z = calm ? 0 : Math.sin(performance.now() / 160) * 4; if (k === 2) disc(x, y, [[62 + z, INK], [55 + z, '#fff'], [42, '#ff5a4d'], [28, '#fff'], [13, '#ff5a4d']]); else s.bug ? s.bug(c, x, y, 50 + z) : pie(x, y, 58 + z); if (s.ps.length > 1 || !full) label(c, qs.map(q => q.p.nm).join(', '), x, y + 92, 28, qs.length > 1 ? '#fff' : col(qs[0])); }
  for (const q of m) { q.l -= 1 / 60; c.globalAlpha = clamp(q.l, 0, 1); disc(q.x, q.y, [[15, INK], [10, q.c]]); c.globalAlpha = 1; } s.marks = m.filter(q => q.l > 0);
  for (const q of L) if (q.cb[0] === 3) { const x = X(q.ax), y = Y(q.ay); for (const [w, f] of [[11, INK], [6, col(q)]]) { c.strokeStyle = f; c.lineWidth = w; c.beginPath(); c.arc(x, y, 30, 0, TAU); c.moveTo(x - 42, y); c.lineTo(x - 18, y); c.moveTo(x + 18, y); c.lineTo(x + 42, y); c.moveTo(x, y - 42); c.lineTo(x, y - 18); c.moveTo(x, y + 18); c.lineTo(x, y + 42); c.stroke(); } }
  if (!full) return; const one = L.length === 1 && L[0].cb, k = one ? one[0] : -1, say2 = (a, b) => { label(c, a, W / 2, H / 2 + 150, 54, SUN); label(c, b, W / 2, H / 2 + 212, 32); };
  if (k === 1) say2('Point your phone here and keep still', 'Hold it the way you\u2019ll play'); else if (k === 2) say2('Aim at the target, then tap your phone', 'Target ' + (one[1] + 1) + ' of 5'); else if (k === 3) say2('Test shots: hit the ' + (s.tgt || 'pie'), 'Shot ' + (one[1] + 1) + ' of 5'); else if (k === 4) say2(one[2] + '% accurate', one[2] >= 95 ? 'Tap Play on your phone' : 'Calibrate again on your phone for a closer aim'); else if (one) say2('Pick up your phone', 'Follow the steps on it to set up your aim'); else say2('Set up your aim on your phones', 'Waiting for ' + L.slice(0, 4).map(q => q.p.nm).join(', ') + (L.length > 4 ? ' and more' : ''));
};
if (typeof module === 'object') module.exports = Aim;
