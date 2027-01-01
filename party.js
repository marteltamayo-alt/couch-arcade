// Five more party games. Each one has the same shape as the games in index.html:
// init, step, rank, done, stat (phone text), hud, ready (button lit), bg (still picture), draw.
(globalThis.MV ||= {}).party = 8;
const Party = ({ W, H, TAU, rnd, clamp, adiff, COL, buddy, label, rr, burst, pop, say, mem, LS, L, CAST }) => {
  const C = L.C;
  const X0 = 50, X1 = 1550, Y0 = 84, Y1 = 856, INK = '#1d1a16', SUN = '#ffc917';
  const sheet = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
  const by = (s, f) => [...s.ps].sort(f), hyp = Math.hypot;
  // The floor of a game that leaves marks (paint, noodles): one finished picture, back plus marks, in which only the spots that changed are drawn anew.
  // s.spots: [left, top, right, bottom] of those, or nothing at all if everything changed
  const floor = (s, back, put) => {
    const w = back.width, h = back.height, k = w / W; if (s.back !== back) { s.back = back; s.spots = null; if (!s.all || s.all.width !== w || s.all.height !== h) { s.all = document.createElement('canvas'); s.all.width = w; s.all.height = h; } }
    const c = s.all.getContext('2d', { alpha: false }), L = s.spots?.length < 160 ? s.spots : [[0, 0, W, H]]; s.spots = [];
    for (const [x, y, u, v] of L) { const a = Math.floor(x * k) - 1, b = Math.floor(y * k) - 1; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.beginPath(); c.rect(a, b, Math.ceil(u * k) + 1 - a, Math.ceil(v * k) + 1 - b); c.clip(); c.drawImage(back, 0, 0); c.setTransform(k, 0, 0, k, 0, 0); put(c); c.restore(); }
    return s.all;
  };
  const near = (p, list) => { let b = null, m = 1e9; for (const o of list) if (o !== p) { const d = hyp(o.px - p.px, o.py - p.py); if (d < m) { m = d; b = o; } } return [b, m]; };
  const apart = (list, r, bounce) => { for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) { const a = list[i], b = list[j], dx = b.px - a.px, dy = b.py - a.py, d = hyp(dx, dy) || 1; if (d >= r) continue; const o = (r - d) / 2, nx = dx / d, ny = dy / d; a.px -= nx * o; a.py -= ny * o; b.px += nx * o; b.py += ny * o; const v = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny; if (v > 0) { a.vx -= nx * v * bounce; a.vy -= ny * v * bounce; b.vx += nx * v * bounce; b.vy += ny * v * bounce; } } };
  const run = (p, x, y, sp, grip, dt) => { const g = 1 - Math.exp(-grip * dt); p.vx += (x * sp - p.vx) * g; p.vy += (y * sp - p.vy) * g; p.px += p.vx * dt; p.py += p.vy * dt; if (hyp(x, y) > .15) p.a = Math.atan2(y, x); };
  const wall = (p, r) => { p.px = clamp(p.px, X0 + r, X1 - r); p.py = clamp(p.py, Y0 + r, Y1 - r); };
  const feet = (c, p, f = '#1d1a1633') => { c.fillStyle = f; c.beginPath(); c.ellipse(p.px - 4, p.py + 30, 30, 10, 0, 0, TAU); c.fill(); };
  const name = (c, p, up = 62) => { if (!p.bot) label(c, p.nm, p.px, p.py - up - 12, 24); };
  const humansOut = s => s.live && s.ps.some(p => !p.bot) && s.ps.every(p => p.bot || p.out);
  const circleStart = s => s.ps.forEach((p, i) => { const a = i / s.ps.length * TAU + .5; Object.assign(p, { px: 800 + Math.cos(a) * 520, py: 470 + Math.sin(a) * 270, a: a + Math.PI, vx: 0, vy: 0 }); });

  /* ---------- Paint party ---------- */
  const PC = 10, PW = (X1 - X0) / PC, PH = Math.floor((Y1 - Y0) / PC), PTIME = 60;
  const paint = { ...Games.paint,
    init(s) { s.g2 = new Int8Array(PW * PH).fill(-1); s.spots = null; s.cv = sheet(); s.pc = s.cv.getContext('2d'); s.pc.beginPath(); s.pc.roundRect(X0, Y0, X1 - X0, Y1 - Y0, 6); s.pc.clip(); s.gift = null; s.gt = 5; circleStart(s); s.ps.forEach((p, i) => Object.assign(p, { i, own: 0, ch: .4, daze: 0, big: 0, fast: 0, was: p.ci, tx: p.px, ty: p.py, tT: 0, skill: Math.min(1, rnd(.8, 1) + [-.27, 0, .1, .2][s.cpu]) })); s.ps.forEach(p => paint.dab(s, p, p.px, p.py, 60)); },
    dab(s, p, x, y, r) {
      const c = s.pc; c.fillStyle = COL[p.ci][0]; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); s.spots?.push([x - r, y - r, x + r, y + r]);
      const a = Math.max(0, Math.floor((x - r - X0) / PC)), b = Math.min(PW - 1, Math.floor((x + r - X0) / PC)), t = Math.max(0, Math.floor((y - r - Y0) / PC)), u = Math.min(PH - 1, Math.floor((y + r - Y0) / PC));
      for (let j = t; j <= u; j++) for (let i = a; i <= b; i++) { const dx = X0 + (i + .5) * PC - x, dy = Y0 + (j + .5) * PC - y; if (dx * dx + dy * dy > r * r) continue; const k = j * PW + i, o = s.g2[k]; if (o === p.i) continue; if (o >= 0) s.ps[o].own--; s.g2[k] = p.i; p.own++; }
    },
    at: (s, x, y) => { const i = Math.floor((x - X0) / PC), j = Math.floor((y - Y0) / PC); return i < 0 || j < 0 || i >= PW || j >= PH ? -2 : s.g2[j * PW + i]; },
    step(s, dt) {
      if (!s.gift && (s.gt -= dt) < 0) { s.gift = { x: rnd(200, 1400), y: rnd(200, 740), k: Math.random() < .5 ? 'big' : 'fast' }; }
      for (const p of s.ps) {
        if (p.ci !== p.was) { p.was = p.ci; s.spots = null; s.pc.fillStyle = COL[p.ci][0]; s.g2.forEach((o, k) => { if (o === p.i) { s.pc.beginPath(); s.pc.arc(X0 + (k % PW + .5) * PC, Y0 + (Math.floor(k / PW) + .5) * PC, 9, 0, TAU); s.pc.fill(); } }); }
        p.ch = Math.min(1, p.ch + dt / (p.hk ? .8 : 4)); p.big = Math.max(0, p.big - dt); p.fast = Math.max(0, p.fast - dt); let x = p.x, y = p.y, t = p.tap;
        if (p.daze > 0) { p.daze -= dt; run(p, 0, 0, 0, 3, dt); wall(p, 30); continue; }
        if (p.bot) {
          p.tT -= dt; if (p.tT < 0 || hyp(p.tx - p.px, p.ty - p.py) < 40) { let m = -1e9; for (let i = 0; i < [2, 9, 16, 26][s.cpu]; i++) { const a = p.a + rnd(-2.2, 2.2), d = rnd(120, 420), u = clamp(p.px + Math.cos(a) * d, X0 + 30, X1 - 30), v = clamp(p.py + Math.sin(a) * d, Y0 + 30, Y1 - 30); let q = 0; for (let k = 1; k < 6; k++) { const o = paint.at(s, p.px + (u - p.px) * k / 5, p.py + (v - p.py) * k / 5); q += o === p.i ? 0 : o < 0 ? 1.1 : 1; } q += rnd(0, 1.2); if (q > m) { m = q; p.tx = u; p.ty = v; } } if (s.gift && Math.random() < .5) { p.tx = s.gift.x; p.ty = s.gift.y; } p.tT = rnd(.6, 1.4); }
          const a = Math.atan2(p.ty - p.py, p.tx - p.px); x = Math.cos(a) * p.skill; y = Math.sin(a) * p.skill; const [, d] = near(p, s.ps); if (p.ch >= 1 && Math.random() < dt * (d < 130 ? 3 : .25) * [.3, 1, 1.6, 2.4][s.cpu]) t = 1;
        }
        const on = paint.at(s, p.px, p.py), sp = 330 * (on === p.i ? 1.08 : on >= 0 && !p.hk ? .74 : 1) * (p.fast ? 1.45 : 1) * (p.hk ? 1.25 : 1), ox = p.px, oy = p.py; run(p, x, y, sp, 9, dt); wall(p, 30);
        const r = p.big || p.hk ? 60 : 34; if (hyp(p.px - ox, p.py - oy) > .3) { paint.dab(s, p, p.px, p.py + 8, r); if (Math.random() < .12) { const a = rnd(0, TAU); paint.dab(s, p, p.px + Math.cos(a) * r * 1.25, p.py + 8 + Math.sin(a) * r * 1.25, rnd(6, 13)); } }
        if (t && p.ch >= 1) { p.ch = 0; paint.dab(s, p, p.px, p.py, 125); for (let i = 0; i < 9; i++) { const a = rnd(0, TAU); paint.dab(s, p, p.px + Math.cos(a) * rnd(120, 165), p.py + Math.sin(a) * rnd(120, 165), rnd(12, 28)); } burst(s, p.px, p.py, COL[p.ci][0], 24, 460); say(s, 190, .3, 'sawtooth', .08, 60); s.shake = .12;
          for (const o of s.ps) if (o !== p && !o.hk) { const dx = o.px - p.px, dy = o.py - p.py, d = hyp(dx, dy) || 1; if (d < 165) { o.daze = .9; o.vx = dx / d * 620; o.vy = dy / d * 620; pop(s, 'Splat!', o.px, o.py - 50); } } }
        if (s.gift && hyp(s.gift.x - p.px, s.gift.y - p.py) < 58) { p[s.gift.k] = 6; pop(s, s.gift.k === 'big' ? 'Big brush' : 'Speed', p.px, p.py - 60, SUN); s.gift = null; s.gt = rnd(5, 8); say(s, 500, .25, 'triangle', .1, 1000); }
      }
      apart(s.ps, 62, .6); for (const p of s.ps) { wall(p, 30); p.score = Math.round(p.own / s.g2.length * 100); }
    },
    rank: s => by(s, (a, b) => b.own - a.own), done: s => s.t > PTIME, res: p => p.score + '%',
    stat: p => p.daze > 0 ? 'Splatted!' : p.score + '% covered' + (p.big ? ', big brush' : p.fast ? ', speed' : ''), hud: p => p.score + '%', ready: p => p.ch >= 1 && p.daze <= 0,
    bg(c) {
      /* Plaza Mayor: the lawn and trees round it, and a wide pale floor to paint */L.grass(c, 0, 0, W, H, 120, 5); rr(c, X0 - 34, Y0 - 30, X1 - X0 + 68, Y1 - Y0 + 60, 20, C.ink); rr(c, X0 - 28, Y0 - 24, X1 - X0 + 56, Y1 - Y0 + 48, 16, C.stone); rr(c, X0 - 28, Y1 + 14, X1 - X0 + 56, 10, 5, C.stoneD); for (let i = 0; i < 27; i++) { rr(c, X0 - 18 + i * 57, Y0 - 24, 3, 20, 0, C.stoneD); rr(c, X0 - 18 + i * 57, Y1 + 4, 3, 20, 0, C.stoneD); }
      rr(c, X0 - 6, Y0 - 6, X1 - X0 + 12, Y1 - Y0 + 12, 8, C.ink); rr(c, X0, Y0, X1 - X0, Y1 - Y0, 4, '#fbf6ea'); c.save(); c.beginPath(); c.rect(X0, Y0, X1 - X0, Y1 - Y0); c.clip(); c.strokeStyle = '#eadfc8'; c.lineWidth = 4; c.beginPath(); for (let i = -9; i < 20; i++) { c.moveTo(X0 + i * 110, Y0); c.lineTo(X0 + i * 110 + 772, Y1); c.moveTo(X0 + i * 110 + 772, Y0); c.lineTo(X0 + i * 110, Y1); } c.stroke(); L.star(c, 800, 470, 190, '#f3e6c6', 0, 0.1); L.star(c, 800, 470, 120, '#fbf6ea', 0, 0.1); for (const r of [210, 236]) { c.beginPath(); c.arc(800, 470, r, 0, TAU); c.stroke(); } c.restore();
      for (const [x, y, r] of [[6, 40, 46], [1594, 46, 48], [4, 880, 50], [1598, 876, 46], [150, 8, 34], [1455, 6, 36]]) L.bush(c, x, y, r);
    },
    sheet: (s, back) => floor(s, back, c => c.drawImage(s.cv, 0, 0)),
    draw(c, s) {
      if (s.gift) { const g = s.gift, b = Math.sin(s.t * 5) * 4; c.fillStyle = '#0002'; c.beginPath(); c.ellipse(g.x, g.y + 34, 26, 8, 0, 0, TAU); c.fill(); c.save(); c.translate(g.x, g.y + b); L.star(c, 0, 0, 42, C.cream, 0, 5); rr(c, -26, -20, 52, 46, 12, INK); rr(c, -21, -15, 42, 36, 8, SUN); if (g.k === 'big') { c.rotate(.6); rr(c, -5, -34, 10, 36, 4, '#8f4316'); rr(c, -13, 0, 26, 9, 3, INK); rr(c, -11, 8, 22, 15, 4, '#f0443a'); } else { c.fillStyle = INK; c.beginPath(); c.moveTo(6, -14); c.lineTo(-12, 6); c.lineTo(-1, 6); c.lineTo(-6, 20); c.lineTo(12, -2); c.lineTo(1, -2); c.closePath(); c.fill(); } c.restore(); }
      for (const p of by(s, (a, b) => a.py - b.py)) { feet(c, p); buddy(c, p.px, p.py - 4, 34, p.ci, { lx: Math.cos(p.a), ly: Math.sin(p.a), ko: p.daze > 0, happy: p.big || p.fast }); name(c, p, 66); }
      if (s.live) { const l = Math.max(0, Math.ceil(PTIME - s.t)); if (l < 11) label(c, String(l), W / 2, 200, 110, SUN); else label(c, l + ' s', W / 2, H - 20, 28); }
    } };

  /* ---------- Noodle trails ---------- */
  const TC = 5, TW = (X1 - X0) / TC, TH = Math.ceil((Y1 - Y0) / TC), TR = 5;
  const trails = { ...Games.trails,
    init(s) { s.round = 0; s.ps.forEach(p => p.score = 0); trails.next(s); },
    next(s) {
      s.round++; s.rt = 0; s.gap = 0; s.tie = 0; s.own = new Uint8Array(TW * TH); s.when = new Float32Array(TW * TH); s.lo ||= sheet(); s.hi ||= sheet(); for (const c of [s.lo, s.hi]) c.getContext('2d').clearRect(0, 0, W, H); s.spots = null;
      const n = s.ps.length, off = rnd(0, TAU); s.ps.forEach((p, i) => { const a = off + i / n * TAU; Object.assign(p, { i, px: 800 + Math.cos(a) * 470, py: 470 + Math.sin(a) * 230, a: a + Math.PI + rnd(-.7, .7), out: 0, air: 0, cd: 1.2, hole: rnd(1.5, 2.6), st: 0, th: 0 }); });
    },
    cell: (s, x, y) => { const i = Math.floor((x - X0) / TC), j = Math.floor((y - Y0) / TC); return i < 0 || j < 0 || i >= TW || j >= TH ? -1 : j * TW + i; },
    hit(s, p, x, y) { const k = trails.cell(s, x, y); return k < 0 ? 2 : s.own[k] && !(s.own[k] === p.i + 1 && s.rt - s.when[k] < .32) ? 1 : 0; },
    step(s, dt) { const n = humansOut(s) ? 3 : 1; for (let i = 0; i < n; i++) trails.move(s, dt); },
    move(s, dt) {
      s.rt += dt; const L = s.lo.getContext('2d'), U = s.hi.getContext('2d'); if (s.rt < 1.1) return; const v = Math.min(275, 185 + s.rt * 2.6);
      if (s.gap) { s.gap += dt; if (s.gap > 1.9) { if (s.round >= TR) s.end = 1; else trails.next(s); } return; }
      for (const p of s.ps) {
        if (p.out) continue; p.cd = Math.max(0, p.cd - dt); const was = p.air; p.air = Math.max(0, p.air - dt); if (was && !p.air) burst(s, p.px, p.py, '#fff', 6, 120); let st = p.x, t = p.tap;
        if (p.bot) {
          if ((p.th -= dt) < 0) { p.th = [.17, .05, .04, .03][s.cpu]; let m = -1; const see = s.cpu ? 300 : 150, wise = s.cpu - 1, far = a => { for (let d = 16; d < see; d += 9) if (trails.hit(s, p, p.px + Math.cos(p.a + a) * d, p.py + Math.sin(p.a + a) * d)) return d; return see; }, room = (a, r) => { /* the better ones also look at where they could go from there */ const x = p.px + Math.cos(p.a + a) * r, y = p.py + Math.sin(p.a + a) * r; let b = 0; for (const k of [-1.2, -.6, 0, .6, 1.2]) { let e = 14; while (e < 250 && !trails.hit(s, p, x + Math.cos(p.a + a + k) * e, y + Math.sin(p.a + a + k) * e)) e += 12; b += e / 5; } return b; }, front = far(0); for (const a of [0, .3, -.3, .7, -.7, 1.2, -1.2, 1.8, -1.8]) { const d = a ? far(a) : front, q = Math.min(d, see - 40) + (wise > 0 && d > 40 ? wise * .4 * room(a, Math.min(d, 150) - 14) : 0) - Math.abs(a) * 22 + (Math.sign(a) === Math.sign(p.st) ? 14 : 0); if (q > m) { m = q; p.want = a; } } p.st = clamp(p.want * 3, -1, 1); p.stuck = front < 46 && m < 120; }
          st = p.st; if (p.stuck && !p.cd && Math.random() < dt * [5, 22, 30, 45][s.cpu]) t = 1;
        }
        p.a += st * 3 * dt; if (t && !p.cd) { p.cd = p.hk ? .8 : 3.2; p.air = .5; say(s, 260, .2, 'triangle', .1, 620); }
        const ox = p.px, oy = p.py; p.px += Math.cos(p.a) * v * dt; p.py += Math.sin(p.a) * v * dt; p.hole -= dt; if (p.hole < -.26) p.hole = rnd(1.6, 3);
        if (p.hk) { if (p.px < X0 + 9) p.px = X1 - 10; else if (p.px > X1 - 9) p.px = X0 + 10; if (p.py < Y0 + 9) p.py = Y1 - 10; else if (p.py > Y1 - 9) p.py = Y0 + 10; }
        const edge = p.px < X0 + 8 || p.px > X1 - 8 || p.py < Y0 + 8 || p.py > Y1 - 8; let dead = edge; if (!dead && !p.air) for (const a of [0, .7, -.7]) if (trails.hit(s, p, p.px + Math.cos(p.a + a) * 11, p.py + Math.sin(p.a + a) * 11) === 1) dead = 1;
        if (dead && !p.hk) { p.out = .01; burst(s, p.px, p.py, COL[p.ci][0], 26, 380); s.shake = .2; say(s, 200, .35, 'sawtooth', .1, 45); for (const o of s.ps) if (!o.out) { o.score++; if (!o.bot) pop(s, '+1', o.px, o.py - 34); } continue; }
        if (p.air || p.hole < 0 || hyp(p.px - ox, p.py - oy) > 60) continue;
        for (const [c, w, f] of [[L, 21, COL[p.ci][1]], [U, 13, COL[p.ci][0]]]) { c.strokeStyle = f; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(ox, oy); c.lineTo(p.px, p.py); c.stroke(); } s.spots?.push([Math.min(ox, p.px) - 14, Math.min(oy, p.py) - 11, Math.max(ox, p.px) + 11, Math.max(oy, p.py) + 16]);
        for (let y = -7; y <= 7; y += TC) for (let x = -7; x <= 7; x += TC) if (x * x + y * y < 60) { const k = trails.cell(s, p.px + x, p.py + y); if (k >= 0 && !(s.own[k] && s.own[k] !== p.i + 1)) { s.own[k] = p.i + 1; s.when[k] = s.rt; } }
      }
      const up = s.ps.filter(p => !p.out); if (up.length > 1 && up.every(p => p.hk) && (s.tie += dt) > 14) { s.gap = .01; for (const p of up) p.score++; pop(s, 'Draw!', 800, 330, SUN); }
      if (up.length < 2) { s.gap = .01; if (up[0]) { up[0].score++; pop(s, up[0].nm + ' survives', 800, 330, SUN); say(s, 520, .4, 'triangle', .12, 1040); } }
    },
    rank: s => by(s, (a, b) => b.score - a.score || (a.out ? 1 : 0) - (b.out ? 1 : 0)), done: s => s.end,
    stat: (p, s) => (p.out ? 'Out until next round. ' : '') + p.score + (p.score === 1 ? ' point' : ' points') + ', round ' + s.round + '/' + TR, hud: p => p.score, ready: p => !p.out && !p.cd,
    bg(c) {
      /* a bilao lined with banana leaf, on the table of a party */rr(c, 0, 0, W, H, 0, '#b9733f'); for (let y = 0; y < H; y += 74) { rr(c, 0, y, W, 4, 0, '#96582b'); rr(c, 0, y + 20, W, 3, 0, '#c9844c'); }
      rr(c, X0 - 42, Y0 - 34, X1 - X0 + 84, Y1 - Y0 + 68, 46, C.ink); rr(c, X0 - 36, Y0 - 28, X1 - X0 + 72, Y1 - Y0 + 56, 40, '#d9a14c'); c.save(); c.beginPath(); c.roundRect(X0 - 36, Y0 - 28, X1 - X0 + 72, Y1 - Y0 + 56, 40); c.clip(); for (let y = Y0 - 28, j = 0; y < Y1 + 30; y += 14, j++) for (let x = X0 - 36 + j % 2 * 14; x < X1 + 40; x += 28) rr(c, x, y, 13, 13, 2, j % 4 < 2 ? '#efc274' : '#f7d48d'); c.restore();
      rr(c, X0 - 6, Y0 - 6, X1 - X0 + 12, Y1 - Y0 + 12, 18, C.ink); rr(c, X0, Y0, X1 - X0, Y1 - Y0, 14, '#174537'); c.save(); c.beginPath(); c.roundRect(X0, Y0, X1 - X0, Y1 - Y0, 14); c.clip(); for (let i = 0; i < 4; i++) { const y = Y0 + i * 193; rr(c, X0, y, X1 - X0, 192, 0, i % 2 ? '#1a4d3d' : '#163f33'); rr(c, X0, y + 92, X1 - X0, 8, 0, '#23604b'); c.strokeStyle = '#1e5845'; c.lineWidth = 3; c.beginPath(); for (let x = X0 - 60; x < X1 + 60; x += 34) { c.moveTo(x, y + 96); c.quadraticCurveTo(x + 30, y + 44, x + 70, y); c.moveTo(x, y + 96); c.quadraticCurveTo(x + 30, y + 148, x + 70, y + 192); } c.stroke(); } c.restore();
      /* calamansi on the corners */for (const [x, y] of [[40, 868], [1560, 74], [78, 882], [1556, 868]]) { L.ink(c, '#7cc142', () => c.arc(x, y, 19, 0, TAU)); L.dot(c, x, y, 13, '#d9ee9a'); c.strokeStyle = '#7cc142'; c.lineWidth = 2.5; c.beginPath(); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 4; c.moveTo(x - Math.cos(a) * 12, y - Math.sin(a) * 12); c.lineTo(x + Math.cos(a) * 12, y + Math.sin(a) * 12); } c.stroke(); }
    },
    sheet: (s, back) => floor(s, back, c => { c.globalAlpha = .3; c.drawImage(s.lo, -3, 5); c.globalAlpha = 1; c.drawImage(s.lo, 0, 0); c.drawImage(s.hi, 0, 0); }),
    draw(c, s) {
      for (const p of s.ps) { if (p.out) continue; const u = p.air ? Math.sin((1 - p.air / .5) * Math.PI) : 0; if (u) { c.fillStyle = '#0006'; c.beginPath(); c.ellipse(p.px, p.py + 6, 20, 9, 0, 0, TAU); c.fill(); }
        if (s.rt < 1.1) { c.save(); c.translate(p.px, p.py); c.rotate(p.a); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(66, 0); c.lineTo(40, -14); c.lineTo(40, 14); c.closePath(); c.fill(); c.restore(); }
        buddy(c, p.px, p.py - 6 - u * 42, 23 + u * 8, p.ci, { lx: Math.cos(p.a), ly: Math.sin(p.a), happy: u > 0 }); if (!p.bot) label(c, p.nm, p.px, p.py - 60 - u * 42, 22); }
      if (s.live) label(c, 'Round ' + s.round + ' of ' + TR, W / 2, H - 20, 28);
    } };

  /* ---------- Hot potato ---------- */
  const TABLES = [[430, 300, 74], [1170, 300, 74], [800, 470, 92], [430, 640, 74], [1170, 640, 74]], HR = 3;
  const potato = { ...Games.potato,
    init(s) { s.round = 0; s.ps.forEach(p => p.score = 0); potato.next(s); },
    next(s) { s.round++; s.rt = 0; s.gap = 0; s.tie = 0; circleStart(s); s.ps.forEach(p => Object.assign(p, { out: 0, cd: 0, ds: 0, safe: 0, skill: Math.min(1, rnd(.86, 1) + [-.24, 0, .06, .12][s.cpu]), w: rnd(0, 9) })); s.hot = []; s.wait = 1; },
    light(s) { const up = s.ps.filter(p => !p.out && !s.hot.some(h => h.p === p)), want = s.ps.filter(p => !p.out).length > 6 ? 3 : s.ps.filter(p => !p.out).length > 4 ? 2 : 1, pool = up.filter(p => !p.hk); while (s.hot.length < want && pool.length) { const p = pool.splice(Math.random() * pool.length | 0, 1)[0], T = rnd(7, 12); s.hot.push({ p, t: T, T, tick: 0 }); pop(s, 'Hot kamote!', p.px, p.py - 90, SUN); say(s, 700, .2, 'square', .07, 350); } },
    step(s, dt) { const n = humansOut(s) ? 3 : 1; for (let i = 0; i < n; i++) potato.move(s, dt); },
    move(s, dt) {
      s.rt += dt; const up = s.ps.filter(p => !p.out); if (!s.gap && (s.wait -= dt) < 0) potato.light(s);
      for (const p of s.ps) {
        if (p.out) { p.out += dt; continue; } p.cd = Math.max(0, p.cd - dt); p.ds = Math.max(0, p.ds - dt); p.safe = Math.max(0, p.safe - dt); const mine = s.hot.find(h => h.p === p); let x = p.x, y = p.y, t = p.tap;
        if (p.bot) {
          let a, go = 1; if (mine) { const [o, d] = near(p, up.filter(o => !o.safe && !s.hot.some(h => h.p === o))); a = o ? Math.atan2(o.py + o.vy * .25 - p.py, o.px + o.vx * .25 - p.px) : p.a; if (d < 210 && Math.random() < dt * [.8, 2.5, 4, 7][s.cpu]) t = 1; }
          else { const [h, d] = near(p, s.hot.map(h => h.p)); if (h && d < 390) { let fx = (p.px - h.px) / d, fy = (p.py - h.py) / d; fx += (p.px < 210 ? 1 : p.px > 1390 ? -1 : 0) * 1.3; fy += (p.py < 220 ? 1 : p.py > 730 ? -1 : 0) * 1.3; a = Math.atan2(fy, fx) + Math.sin(s.rt * 1.7 + p.w) * .5; if (d < 135 && Math.random() < dt * [.6, 2.5, 4, 7][s.cpu]) t = 1; } else { a = Math.sin(s.rt * .5 + p.w) * 3 + p.w; go = .55; if (p.px < 180 || p.px > 1420 || p.py < 190 || p.py > 750) a = Math.atan2(470 - p.py, 800 - p.px); } }
          for (const [u, v, r] of TABLES) { const dx = u - p.px, dy = v - p.py, d = hyp(dx, dy), q = adiff(Math.atan2(dy, dx), a); if (d < r + 90 && Math.abs(q) < 1) a -= Math.sign(q || 1) * (1.15 - Math.abs(q)); } x = Math.cos(a) * p.skill * go; y = Math.sin(a) * p.skill * go;
        }
        if (t && !p.cd) { p.cd = p.hk ? .5 : 2.2; p.ds = .22; const m = hyp(x, y) > .15 ? Math.atan2(y, x) : p.a; p.vx = Math.cos(m) * 860; p.vy = Math.sin(m) * 860; burst(s, p.px, p.py + 20, '#fff', 7, 130); say(s, 240, .15, 'triangle', .1, 500); }
        run(p, x, y, (mine ? 335 : 296) * (p.hk ? 1.2 : 1), p.ds ? 2 : 9, dt); wall(p, 34);
        for (const [u, v, r] of TABLES) { const dx = p.px - u, dy = p.py - v, d = hyp(dx, dy) || 1; if (d < r + 32) { p.px = u + dx / d * (r + 32); p.py = v + dy / d * (r + 32); } }
      }
      for (const h of s.hot) { for (const o of up) if (o !== h.p && !o.safe && !o.hk && !s.hot.some(k => k.p === o) && hyp(o.px - h.p.px, o.py - h.p.py) < 74) { h.p.safe = .7; pop(s, 'Yours!', o.px, o.py - 80); h.p = o; o.vx *= .3; o.vy *= .3; h.t = Math.max(h.t, 1); say(s, 420, .12, 'square', .08, 840); break; } }
      apart(up, 68, .7);
      for (const h of s.hot) { h.t -= dt; if ((h.tick -= dt) < 0) { h.tick = clamp(h.t / h.T * .8, .09, .7); h.beat = 1; say(s, h.t < 3 ? 980 : 620, .05, 'square', .05); } h.beat = Math.max(0, (h.beat || 0) - dt * 6);
        if (h.t <= 0) { const p = h.p; h.done = 1; if (p.hk) continue; p.out = .01; burst(s, p.px, p.py, '#ff8a1e', 34, 560); burst(s, p.px, p.py, SUN, 20, 380); burst(s, p.px, p.py, '#5a4636', 14, 300); s.shake = .45; pop(s, 'Boom!', p.px, p.py - 60, SUN); say(s, 120, .6, 'sawtooth', .16, 30); for (const o of s.ps) if (!o.out) o.score++; s.wait = 1.1; } }
      s.hot = s.hot.filter(h => !h.done && !h.p.out); const left = s.ps.filter(p => !p.out);
      if (!s.gap && left.length > 1 && left.every(p => p.hk) && (s.tie += dt) > 14) { s.gap = .01; s.hot = []; for (const p of left) p.score += 2; pop(s, 'Draw!', 800, 330, SUN); }
      if (!s.gap && left.length < 2) { s.gap = .01; s.hot = []; if (left[0]) { left[0].score += 2; pop(s, left[0].nm + ' wins the round', 800, 330, SUN); say(s, 520, .4, 'triangle', .12, 1040); } }
      if (s.gap) { s.gap += dt; if (s.gap > 2.1) { if (s.round >= HR) s.end = 1; else potato.next(s); } }
    },
    rank: s => by(s, (a, b) => b.score - a.score || (a.out ? 1 : 0) - (b.out ? 1 : 0)), done: s => s.end,
    stat: (p, s) => p.out ? 'Boom! Out until next round' : s.hot.some(h => h.p === p) ? 'You have it! Tag someone!' : p.score + (p.score === 1 ? ' point' : ' points') + ', round ' + s.round + '/' + HR, hud: p => p.score, ready: p => !p.out && !p.cd,
    bg(c) {
      /* a carinderia: painted wall, tiled floor, round tables with the day's food */rr(c, 0, 0, W, H, 0, '#1f9488'); for (let x = 0; x < W; x += 64) rr(c, x, 0, 4, H, 0, '#1a7f75'); rr(c, X0 - 20, Y0 - 16, X1 - X0 + 40, Y1 - Y0 + 32, 18, C.ink); rr(c, X0 - 14, Y0 - 10, X1 - X0 + 28, Y1 - Y0 + 20, 14, C.cream); rr(c, X0, Y0, X1 - X0, Y1 - Y0, 8, '#f6e3bd'); c.save(); c.beginPath(); c.roundRect(X0, Y0, X1 - X0, Y1 - Y0, 8); c.clip(); for (let j = 0; j < 9; j++) for (let i = 0; i < 17; i++) { const x = X0 + i * 94 - 2, y = Y0 + j * 94 - 30; if ((i + j) % 2) rr(c, x, y, 94, 94, 0, '#efd2a0'); L.flat(c, (i + j) % 2 ? '#e0a35f' : '#e3b981', () => L.poly(c, [x, y - 13], [x + 13, y], [x, y + 13], [x - 13, y])); } c.restore();
      for (const [x, t, a] of [[150, 'Silog 65', C.red], [1400, 'Libre sabaw', C.leaf]]) { L.boxI(c, x - 104, 12, 208, 48, 8, a, 5); L.word(c, t, x, 37, 27, C.cream); }
      const top = '#e5484d', cups = [C.gold, '#8fd3f7', '#ff9fce'];
      TABLES.forEach(([x, y, r], i) => { L.dot(c, x - 10, y + 15, r + 4, '#1d1a1633'); for (let k = 0; k < 4; k++) { const a = k * TAU / 4 + .78; L.ink(c, ['#3f86e8', '#e8603a', '#37a866', '#3f86e8', '#e8603a'][i], () => c.arc(x + Math.cos(a) * (r - 8), y + Math.sin(a) * (r - 8), 19, 0, TAU), 5); } L.ink(c, top, () => c.arc(x, y, r - 9, 0, TAU), 6); c.save(); c.beginPath(); c.arc(x, y, r - 9, 0, TAU); c.clip(); for (let u = -5; u < 5; u++) for (let v = -5; v < 5; v++) if ((u + v) % 2 === 0) rr(c, x + u * 22, y + v * 22, 22, 22, 0, '#fff3e0'); c.restore();
        L.ink(c, '#fff', () => c.arc(x, y, r * .5, 0, TAU), 4); L.dot(c, x, y, r * .4, '#eef3f8'); const q = r / 74;
        if (i % 3 === 0) { L.ink(c, '#fffdf6', () => c.ellipse(x - 9 * q, y + 3, 17 * q, 15 * q, 0, 0, TAU), 3); L.ink(c, '#fff', () => c.ellipse(x + 11 * q, y - 9 * q, 15 * q, 12 * q, .3, 0, TAU), 3); L.dot(c, x + 11 * q, y - 9 * q, 6 * q, C.gold); for (const d of [0, 10]) L.ink(c, '#c43a35', () => c.roundRect(x + 2, y + 6 * q + d, 23 * q, 8, 4), 3); }
        else if (i === 2) { L.ink(c, '#b2602b', () => c.arc(x, y, r * .36, 0, TAU), 4); for (const [u, v, f] of [[-13, -7, '#6b3a1c'], [12, -11, '#6b3a1c'], [1, 13, '#6b3a1c'], [-16, 11, C.leaf], [16, 8, '#e9d6a0']]) L.ink(c, f, () => c.ellipse(x + u, y + v, 9, 7, u, 0, TAU), 2.5); }
        else { for (const [u, v, a] of [[-9, -6, .3], [6, 2, .5], [-4, 11, .2]]) L.at(c, x + u * q, y + v * q, q, () => { L.boxI(c, -19, -6, 38, 12, 6, '#d98b35', 3); L.box(c, -14, -4, 24, 3, 1.5, '#f6c070'); }, a); }
        L.ink(c, cups[i % 3], () => c.arc(x + r * .62, y - r * .32, 11 * q, 0, TAU), 3.5); L.dot(c, x + r * .62, y - r * .32, 6.5 * q, '#ffffffaa'); });
    },
    draw(c, s) {
      for (const p of s.ps) if (p.out && p.out < .5) buddy(c, p.px, p.py, 36 * (1 - p.out * 2), p.ci, { ko: 1 });
      for (const p of by(s, (a, b) => a.py - b.py)) { if (p.out) continue; const h = s.hot.find(h => h.p === p); if (h) { c.fillStyle = '#f0443a' + (h.beat > .5 ? '88' : '44'); c.beginPath(); c.arc(p.px, p.py, 56 + h.beat * 8, 0, TAU); c.fill(); } feet(c, p); buddy(c, p.px, p.py, 36, p.ci, { lx: Math.cos(p.a), ly: Math.sin(p.a), happy: !h && p.ds > 0 }); const low = p.py < 215; name(c, p, h && !low ? 126 : 66);
        if (h) { const hot = 1 - h.t / h.T, k = 1 + h.beat * .16; c.save(); c.translate(p.px, low ? p.py + 66 : p.py - (p.ci === 1 ? 102 : 76)); c.scale(k, k); c.rotate(Math.sin(s.t * 14) * .08); c.fillStyle = INK; c.beginPath(); c.ellipse(0, 0, 35, 27, .2, 0, TAU); c.fill(); c.fillStyle = `rgb(${185 + hot * 60},${125 - hot * 70},${65 - hot * 30})`; c.beginPath(); c.ellipse(0, 0, 30, 22, .2, 0, TAU); c.fill(); c.fillStyle = '#0003'; for (const [u, v] of [[-14, -4], [8, 8], [12, -8], [-4, 9]]) { c.beginPath(); c.ellipse(u, v, 3.5, 2.5, .4, 0, TAU); c.fill(); } c.strokeStyle = INK; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(14, -20); c.quadraticCurveTo(20, -36, 32, -34); c.stroke(); c.fillStyle = h.beat > .4 ? '#fff' : SUN; c.beginPath(); c.arc(34, -35, 7 + h.beat * 5, 0, TAU); c.fill(); c.restore(); } }
      if (s.live) label(c, 'Round ' + s.round + ' of ' + HR, W / 2, H - 20, 28);
    } };

  /* ---------- Sofa soccer ---------- */
  const FX0 = 110, FX1 = 1490, GY0 = 325, GY1 = 615, NET = 72, BR = 27, GOALS = Games.soccer.goal, STIME = 120, TEAM = [['#f0443a', 'Red team'], ['#1f5cff', 'Blue team']], CUT = [[FX0, Y0, 1, 1], [FX1, Y0, -1, 1], [FX0, Y1, 1, -1], [FX1, Y1, -1, -1]];
  const soccer = { ...Games.soccer,
    init(s) { s.sc = [0, 0]; s.ps.forEach((p, i) => Object.assign(p, { tm: i % 2, goals: 0, cd: 0, kick: 0, skill: rnd(.84, .96) + [-.24, 0, .07, .14][s.cpu] })); soccer.kickoff(s, 0); },
    kickoff(s, side) { s.ball = { px: 800 + (side ? (side > 0 ? 110 : -110) : 0), py: 470, vx: 0, vy: 0, r: 0 }; s.gap = 0; const c = [0, 0], n = [0, 1].map(t => s.ps.filter(p => p.tm === t).length); for (const p of s.ps) { const k = c[p.tm]++, row = k % 2, d = p.tm ? 1 : -1; p.px = 800 + d * (row ? 480 : 250); p.py = 470 + (n[p.tm] < 2 ? 0 : (k - (n[p.tm] - 1) / 2) * 150); p.vx = p.vy = 0; p.a = p.tm ? Math.PI : 0; } },
    step(s, dt) {
      const b = s.ball; for (const p of s.ps) {
        p.cd = Math.max(0, p.cd - dt); p.kick = Math.max(0, p.kick - dt); let x = p.x, y = p.y, t = p.tap; const dir = p.tm ? -1 : 1, gx = p.tm ? FX0 : FX1, dx = b.px - p.px, dy = b.py - p.py, d = hyp(dx, dy) || 1;
        if (p.bot) {
          const mates = s.ps.filter(o => o.tm === p.tm).sort((a, c) => hyp(a.px - b.px, a.py - b.py) - hyp(c.px - b.px, c.py - b.py)), role = mates.indexOf(p), fx = b.px + b.vx * .22, fy = b.py + b.vy * .22; let tx, ty;
          if (role === 0) { const g = Math.atan2(470 - fy, gx - fx), behind = (p.px - fx) * dir < 10; tx = fx - Math.cos(g) * (behind ? 42 : 100); ty = fy - Math.sin(g) * (behind ? 42 : 0) + (behind ? 0 : (p.py < fy ? -80 : 80)); if (d < 92 && dx * dir > -8 && Math.random() < dt * [2.5, 7, 10, 15][s.cpu]) t = 1; }
          else if (role === mates.length - 1) { const own = p.tm ? FX1 : FX0; tx = own + (fx - own) * .5; ty = 470 + (fy - 470) * .5; if (d < 90 && dx * dir > -20 && Math.random() < dt * [3, 8, 11, 16][s.cpu]) t = 1; } else { tx = fx + dir * 200; ty = 470 + (fy < 470 ? 1 : -1) * 170 + (role - 1) * 60; }
          const q = hyp(tx - p.px, ty - p.py) || 1, m = Math.min(1, q / 50) * p.skill; x = (tx - p.px) / q * m; y = (ty - p.py) / q * m;
        }
        run(p, x, y, p.hk ? 400 : 300, 8, dt); p.px = clamp(p.px, FX0 - (p.py > GY0 + 30 && p.py < GY1 - 30 ? 40 : -34), FX1 + (p.py > GY0 + 30 && p.py < GY1 - 30 ? 40 : -34)); p.py = clamp(p.py, Y0 + 34, Y1 - 34);
        for (const [cx, cy, ux, uy] of CUT) { const k = ((p.px - cx) * ux + (p.py - cy) * uy) / Math.SQRT2, m = 78; if (k < m) { p.px += ux * (m - k) / Math.SQRT2; p.py += uy * (m - k) / Math.SQRT2; } }
        if (t && !p.cd && !s.gap) { p.cd = p.hk ? .15 : .55; p.kick = .18; if (d < (p.hk ? 190 : 104)) { let a = Math.atan2(dy, dx); if (hyp(x, y) > .3) a += adiff(Math.atan2(y, x), a) * .55; const g = Math.atan2(470 - b.py, gx - b.px), q = adiff(g, a); if (p.bot) { if (Math.abs(q) < 1.3) a = Math.atan2(470 + rnd(-125, 125) - b.py, gx - b.px); const er = [.34, .13, .07, .03][s.cpu]; a += rnd(-er, er); } else if (Math.abs(q) < (p.hk ? 3 : .6)) a += q * (p.hk ? 1 : .6); const v = p.hk ? 1400 : 1000; b.vx = Math.cos(a) * v; b.vy = Math.sin(a) * v; b.last = p; burst(s, b.px, b.py, '#fff', 8, 200); say(s, 170, .14, 'square', .1, 60); } }
      }
      apart(s.ps, 68, .6);
      for (const p of s.ps) { const dx = b.px - p.px, dy = b.py - p.py, d = hyp(dx, dy) || 1, r = 34 + BR; if (d < r) { const nx = dx / d, ny = dy / d, v = (p.vx - b.vx) * nx + (p.vy - b.vy) * ny; b.px = p.px + nx * r; b.py = p.py + ny * r; if (v > 0) { b.vx += nx * v * 1.35; b.vy += ny * v * 1.35; if (v > 160) say(s, 130, .07, 'square', .04, 80); } b.last = p; } }
      const f = Math.exp(-.6 * dt); b.vx *= f; b.vy *= f; const sp = hyp(b.vx, b.vy); if (sp > 1500) { b.vx *= 1500 / sp; b.vy *= 1500 / sp; } b.px += b.vx * dt; b.py += b.vy * dt; b.r += b.vx * dt / BR; // a ball resting on the boards rolls gently back into play
      { const e = (b.py < Y0 + BR + 14 ? 1 : b.py > Y1 - BR - 14 ? -1 : 0), g = (b.px < FX0 + BR + 14 ? 1 : b.px > FX1 - BR - 14 ? -1 : 0), k = CUT.some(([cx, cy, ux, uy]) => ((b.px - cx) * ux + (b.py - cy) * uy) / Math.SQRT2 < 78 + BR + 14); if (e || k) b.vy += Math.sign(470 - b.py) * 420 * dt; if (g && !(b.py > GY0 && b.py < GY1) || k) b.vx += Math.sign(800 - b.px) * 420 * dt; }
      const mouth = b.py > GY0 && b.py < GY1, inside = b.px < FX0 || b.px > FX1;
      if (b.py < Y0 + BR) { b.py = Y0 + BR; b.vy = Math.abs(b.vy) * .8; } if (b.py > Y1 - BR) { b.py = Y1 - BR; b.vy = -Math.abs(b.vy) * .8; }
      if (mouth) { if (inside) { b.py = clamp(b.py, GY0 + BR, GY1 - BR); if (b.px < FX0 - NET + BR) { b.px = FX0 - NET + BR; b.vx = Math.abs(b.vx) * .2; } if (b.px > FX1 + NET - BR) { b.px = FX1 + NET - BR; b.vx = -Math.abs(b.vx) * .2; } } } else { if (b.px < FX0 + BR) { b.px = FX0 + BR; b.vx = Math.abs(b.vx) * .8; } if (b.px > FX1 - BR) { b.px = FX1 - BR; b.vx = -Math.abs(b.vx) * .8; } }
      for (const [cx, cy, ux, uy] of CUT) { const k = ((b.px - cx) * ux + (b.py - cy) * uy) / Math.SQRT2, m = 78 + BR; if (k < m) { b.px += ux * (m - k) / Math.SQRT2; b.py += uy * (m - k) / Math.SQRT2; const v = (b.vx * ux + b.vy * uy) / Math.SQRT2; if (v < 0) { b.vx -= 1.8 * v * ux / Math.SQRT2; b.vy -= 1.8 * v * uy / Math.SQRT2; } } }
      if (!s.gap && (b.px < FX0 - 8 || b.px > FX1 + 8)) { const t = b.px > 800 ? 0 : 1; s.sc[t]++; s.gap = .01; s.last = t; const w = b.last; if (w && w.tm === t) w.goals++; pop(s, w && w.tm !== t ? 'Own goal!' : 'Goal!', 800, 330, SUN); burst(s, b.px, b.py, TEAM[t][0], 40, 620); burst(s, b.px, b.py, SUN, 20, 480); s.shake = .3; say(s, 523, .5, 'triangle', .14, 1046); }
      if (s.gap) { s.gap += dt; if (s.gap > 1.7) { if (s.sc[s.last] >= GOALS || s.t > STIME) s.end = 1; else soccer.kickoff(s, s.last ? -1 : 1); } } for (const p of s.ps) p.score = s.sc[p.tm];
      if (!s.gap && s.t > STIME && (s.sc[0] !== s.sc[1] || s.t > STIME + 45)) s.end = 1;
    },
    rank: s => by(s, (a, b) => b.score - a.score || a.tm - b.tm || b.goals - a.goals), done: s => s.end, place: (p, s) => p.score === Math.max(...s.sc) ? 1 : 2,
    title: s => s.sc[0] === s.sc[1] ? 'It\u2019s a draw' : TEAM[s.sc[0] > s.sc[1] ? 0 : 1][1] + ' wins ' + Math.max(...s.sc) + '\u2013' + Math.min(...s.sc), champs: s => s.sc[0] === s.sc[1] ? [] : s.ps.filter(p => p.score === Math.max(...s.sc)), res: p => p.goals + (p.goals === 1 ? ' goal' : ' goals'),
    stat: (p, s) => TEAM[p.tm][1] + ', ' + s.sc[p.tm] + '\u2013' + s.sc[1 - p.tm], hud: p => p.score, ready: p => !p.cd,
    bg(c) {
      /* a side street off Dapitan: sidewalks, parked rides, chalk lines and a pair of net goals */L.pavers(c, 0, 0, W, H, 54); L.lay(c, 'jeep', 190, 30, 0, { a: C.blue, l: 230, w: 74 }); L.lay(c, 'taxi', 1445, 34, Math.PI, { l: 150, w: 70 }); L.lay(c, 'taxi', 330, 884, 0, { a: '#8fd3f7', l: 150, w: 66, t: 0 }); L.lay(c, 'jeep', 1180, 886, Math.PI, { a: C.leaf, l: 230, w: 72 });
      const k = 78 * Math.SQRT2, path = () => { c.beginPath(); c.moveTo(FX0 + k, Y0); c.lineTo(FX1 - k, Y0); c.lineTo(FX1, Y0 + k); c.lineTo(FX1, Y1 - k); c.lineTo(FX1 - k, Y1); c.lineTo(FX0 + k, Y1); c.lineTo(FX0, Y1 - k); c.lineTo(FX0, Y0 + k); c.closePath(); };
      for (const [x, v] of [[FX0, -1], [FX1, 1]]) { const a = v < 0 ? x - NET : x; rr(c, a - 9, GY0 - 11, NET + 18, GY1 - GY0 + 22, 14, INK); rr(c, a - 3, GY0 - 5, NET + 6, GY1 - GY0 + 10, 9, '#fff'); rr(c, a + 4, GY0 + 2, NET - 8, GY1 - GY0 - 4, 5, v < 0 ? C.redD : C.blueD); c.strokeStyle = '#ffffff77'; c.lineWidth = 2.5; c.beginPath(); for (let i = 12; i < NET; i += 15) { c.moveTo(a + i, GY0); c.lineTo(a + i, GY1); } for (let i = 14; i < GY1 - GY0; i += 16) { c.moveTo(a, GY0 + i); c.lineTo(a + NET, GY0 + i); } c.stroke(); }
      c.lineJoin = 'round'; path(); c.lineWidth = 30; c.strokeStyle = INK; c.stroke(); path(); c.lineWidth = 20; c.strokeStyle = C.kerb; c.stroke(); path(); c.setLineDash([40, 40]); c.strokeStyle = C.red; c.stroke(); c.setLineDash([]);
      c.save(); path(); c.clip(); L.asphalt(c, FX0, Y0, FX1 - FX0, Y1 - Y0); for (const [x, y, r] of [[420, 700, 60], [1150, 240, 74], [640, 200, 40]]) L.dot(c, x, y, r, '#4b4757', r * .6); for (const [x, y] of [[520, 690], [1100, 300]]) { L.dot(c, x, y, 21, INK); L.dot(c, x, y, 17, '#7b7689'); for (const d of [-7, 0, 7]) rr(c, x - 10, y + d - 1.5, 20, 3, 1, INK); }
      c.strokeStyle = '#fff6e0d8'; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); c.moveTo(800, Y0); c.lineTo(800, Y1); c.stroke(); c.beginPath(); c.arc(800, 470, 120, 0, TAU); c.stroke(); for (const x of [FX0, FX1 - 170]) c.strokeRect(x, GY0 - 60, 170, GY1 - GY0 + 120); L.star(c, 800, 470, 52, '#fff6e0d8', 0, 0.1); c.restore();
      for (const [x, f] of [[FX0, C.red], [FX1, C.blue]]) { c.strokeStyle = f; c.lineWidth = 11; c.beginPath(); c.moveTo(x, GY0); c.lineTo(x, GY1); c.stroke(); for (const y of [GY0, GY1]) { L.dot(c, x, y, 16, INK); L.dot(c, x, y, 11.5, '#fff'); } }
      for (const [x, y, r] of [[60, 110, 36], [1546, 176, 40], [54, 830, 42], [1540, 760, 36]]) L.bush(c, x, y, r);
    },
    draw(c, s) {
      if (s.live) { c.save(); c.globalAlpha = .92; label(c, String(s.sc[0]), 690, 150, 96, '#fff', TEAM[0][0]); label(c, String(s.sc[1]), 910, 150, 96, '#fff', TEAM[1][0]); c.restore(); }
      const b = s.ball; for (const p of by(s, (a, b) => a.py - b.py)) { c.fillStyle = '#0003'; c.beginPath(); c.ellipse(p.px - 4, p.py + 34, 36, 13, 0, 0, TAU); c.fill(); c.fillStyle = TEAM[p.tm][0]; c.strokeStyle = '#fff'; c.lineWidth = 4; c.beginPath(); c.ellipse(p.px, p.py + 27, 52, 23, 0, 0, TAU); c.fill(); c.stroke(); if (p.kick) { c.strokeStyle = '#fff'; c.lineWidth = 6; c.beginPath(); c.arc(p.px, p.py, 50 + (.18 - p.kick) * 200, 0, TAU); c.stroke(); } buddy(c, p.px, p.py - 4, 34, p.ci, { lx: clamp((b.px - p.px) / 200, -1, 1), ly: clamp((b.py - p.py) / 200, -1, 1), happy: s.gap && s.last === p.tm }); name(c, p, 68); }
      c.fillStyle = '#0003'; c.beginPath(); c.ellipse(b.px - 4, b.py + 22, 24, 9, 0, 0, TAU); c.fill(); c.save(); c.translate(b.px, b.py); c.fillStyle = INK; c.beginPath(); c.arc(0, 0, BR + 3, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(0, 0, BR - 1, 0, TAU); c.fill(); c.clip(); c.rotate(b.r); c.fillStyle = INK; for (let i = 0; i < 6; i++) { const a = i / 5 * TAU, k = i < 5 ? 25 : 0; c.beginPath(); for (let j = 0; j < 5; j++) c.lineTo(Math.cos(a) * k + Math.cos(j / 5 * TAU + a) * 9, Math.sin(a) * k + Math.sin(j / 5 * TAU + a) * 9); c.fill(); } c.restore();
      if (s.live) { const l = Math.ceil(STIME - s.t); label(c, l > 0 ? l + ' s' : 'Next goal wins', W / 2, H - 18, 28, l < 11 ? SUN : '#fff'); }
    } };
  /* ---------- Zombie fort: everyone on one side, a shop between levels ---------- */
  const KX = 800, KY = 480, HX = 290, HY = 172, SHOP = 25;
  const { GUNS, GUNC, WALLS, WALLC, KEEP, ARMC, TURC, ZAPC } = Games.fort.table;
  const ZK = { walker: [34, 58, 9, 24, 12], runner: [20, 118, 6, 19, 14], brute: [170, 40, 26, 40, 45], boss: [1100, 34, 55, 74, 300] };
  const SEGS = []; for (const v of [-1, 1]) for (let i = 0; i < 4; i++) SEGS.push({ x: KX - HX + (i + .5) * HX / 2, y: KY + v * HY, w: HX / 2, h: 30 }); for (const u of [-1, 1]) for (let i = 0; i < 3; i++) SEGS.push({ x: KX + u * HX, y: KY - HY + (i + .5) * HY * 2 / 3, w: 30, h: HY * 2 / 3 });
  const segAt = (x, y) => { const dx = x - KX, dy = y - KY; return Math.abs(dx) / HX > Math.abs(dy) / HY ? 8 + (dx > 0 ? 3 : 0) + clamp(Math.floor((dy + HY) / (HY * 2) * 3), 0, 2) : (dy > 0 ? 4 : 0) + clamp(Math.floor((dx + HX) / (HX * 2) * 4), 0, 3); };
  const inFort = (x, y) => Math.abs(x - KX) < HX + 22 && Math.abs(y - KY) < HY + 22;
  const TUR = [[-1, -1], [1, 1], [1, -1], [-1, 1]].map(([u, v]) => [KX + u * (HX - 4), KY + v * (HY - 4)]);
  const fort = { ...Games.fort,
    init(s) { Object.assign(s, { lv: 0, ph: 'wave', wl: 0, tn: 0, tl: 0, zl: 0, keep: KEEP[0], seg: SEGS.map(() => WALLS[0][1]), zs: [], bs: [], mines: [], coins: [], zaps: [], tc: [0, 0, 0, 0], ta: [0, 0, 0, 0], zc: 0, sn: 0, hurt: 0 }); s.ps.forEach((p, i) => { const a = i / s.ps.length * TAU + .4; Object.assign(p, { px: KX + Math.cos(a) * 175, py: KY + Math.sin(a) * 112, a, vx: 0, vy: 0, pts: 0, gun: 0, arm: 0, hp: 100, down: 0, cd: 0, kills: 0, post: a, w: rnd(0, 9), rdy: 0, bt: 0, hit: 0, nc: 0, mc: 0 }); }); fort.wave(s); },
    wave(s) {
      s.lv++; s.ph = 'wave'; s.nades ||= []; s.wt = 0; s.ps.forEach(p => { p.rdy = 0; }); const L = s.lv, n = s.ps.length / 4, q = [], N = Math.round((8 + L * 3.5) * n * (s.live ? 1 : .7));
      for (let i = 0; i < N; i++) { const r = Math.random(); q.push(L > 2 && r < Math.min(.22, .04 * L - .05) ? 'brute' : L > 1 && r > .72 - L * .01 ? 'runner' : 'walker'); } if (L % 5 === 0) for (let i = 0; i < Math.max(1, Math.round(n * L / 8)); i++) q.splice(Math.floor(q.length * .4), 0, 'boss');
      s.q = q; s.st = 1.4; s.side = rnd(0, TAU); s.hm = 1.1 * Math.pow(1.38, L - 1); s.dm = 1 + (L - 1) * .28; say(s, 180, .7, 'sawtooth', .07, 90);
    },
    spawn(s, k) { const [hp, sp, dmg, r, v] = ZK[k], a = Math.random() < .55 ? s.side + rnd(-.8, .8) : rnd(0, TAU), x = clamp(KX + Math.cos(a) * 1200, 0, W), y = clamp(KY + Math.sin(a) * 900, 70, H + 10), h = hp * s.hm; s.zs.push({ k, px: x, py: y, hp: h, mh: h, sp: sp * rnd(.88, 1.12) * Math.min(1.45, 1 + s.lv * .022), dmg: dmg * s.dm, r, v, cd: 0, in: 0, w: rnd(0, 9), hit: 0, f: 1 }); },
    pub: s => { const b = s.ph === 'shop'; return [s.wl, s.tn, s.tl, s.zl, s.mines.length, fort.broken(s) ? 1 : 0, b ? Math.max(0, Math.ceil(s.wt)) : 0, s.lv, b ? 1 : 0]; },
    own: (p, s) => [Math.floor(p.pts), p.gun, p.arm, p.rdy ? 1 : 0, p.down || p.nc > 0 ? 0 : 1, s && !p.down && fort.near(s, p) >= 0 ? 1 : 0],
    // the damaged wall piece within reach, or -1
    near(s, p) { const m = WALLS[s.wl][1]; let b = -1, q = 105; SEGS.forEach((g, i) => { if (s.seg[i] >= m - 1) return; const d = hyp(Math.max(0, Math.abs(p.px - g.x) - g.w / 2), Math.max(0, Math.abs(p.py - g.y) - g.h / 2)); if (d < q) { q = d; b = i; } }); return b; },
    act(s, p, k) {
      if (p.down || s.end) return;
      if (k === 'nade' && p.nc <= 0 && s.ph === 'wave') { p.nc = p.hk ? .5 : 9; let b = null, m = 520; if (!p.ax && !p.ay) for (const z of s.zs) { const d = hyp(z.px - p.px, z.py - p.py); if (d < m) { m = d; b = z; } } s.nades.push({ x: p.px, y: p.py, u: clamp(b ? b.px : p.px + Math.cos(p.a) * 330, 30, 1570), v: clamp(b ? b.py : p.py + Math.sin(p.a) * 330, 90, 870), t: 0, p }); say(s, 300, .2, 'triangle', .08, 620); }
      if (k === 'mend' && p.mc <= 0) { const i = fort.near(s, p), m = WALLS[s.wl][1]; if (i < 0) return; p.mc = p.hk ? .15 : .7; s.seg[i] = Math.min(m, s.seg[i] + m * (p.hk ? 1 : .22)); burst(s, SEGS[i].x, SEGS[i].y, '#fff', 7, 150); say(s, 240, .09, 'square', .07, 200); }
    },
    broken: s => s.keep < KEEP[s.wl] - 1 || s.seg.some(h => h < WALLS[s.wl][1] - 1),
    buy(s, p, k) {
      if (s.end) return; if (k === 'go') { if (s.ph === 'shop') p.rdy = 1; return; } const it = fort.shop(fort.pub(s), fort.own(p)).find(i => i.k === k); if (!it || !it.c || p.pts < it.c && !p.hk) { say(s, 160, .12, 'square', .05, 110); return; } if (!p.hk) p.pts -= it.c;
      if (k === 'gun') p.gun++; if (k === 'armour') { p.arm++; p.hp = 100 + p.arm * 50; } if (k === 'walls') { s.wl++; s.keep = KEEP[s.wl]; s.seg.fill(WALLS[s.wl][1]); } if (k === 'turret') s.tn < 4 ? s.tn++ : s.tl++; if (k === 'zap') s.zl++; if (k === 'fix') { s.keep = KEEP[s.wl]; s.seg.fill(WALLS[s.wl][1]); }
      if (k === 'mines') for (let i = 0; i < 6; i++) { let x, y; do { x = rnd(120, 1480); y = rnd(130, 830); } while (Math.abs(x - KX) < HX + 60 && Math.abs(y - KY) < HY + 50); s.mines.push([x, y]); }
      pop(s, p.nm + ': ' + it.n, p.px, p.py - 60, SUN); burst(s, p.px, p.py, SUN, 12, 260); say(s, 520, .2, 'triangle', .1, 1040);
    },
    pay(s, v, p) { for (const o of s.ps) o.pts += o === p ? v : Math.ceil(v * .3); if (p) p.kills++; },
    harm(s, z, d, p) { if (z.hp <= 0) return; z.hp -= d; z.hit = .1; if (z.hp > 0) return; fort.pay(s, z.v, p); burst(s, z.px, z.py, '#a9cf52', z.k === 'boss' ? 40 : 9, z.k === 'boss' ? 560 : 260); if (z.k === 'boss') { s.shake = .35; pop(s, 'Boss down!', z.px, z.py - 70, SUN); } if (s.sn <= 0) say(s, 210, .12, 'sawtooth', .04, 70); if (Math.random() < .14 || z.k !== 'walker' && z.k !== 'runner') s.coins.push([clamp(z.px, 60, 1540), clamp(z.py, 110, 850), z.k === 'boss' ? 100 : 30, 12]); },
    boom(s, x, y, r, d, p) { burst(s, x, y, '#ff8a1e', 22, 460); burst(s, x, y, SUN, 10, 300); s.shake = Math.max(s.shake, .15); say(s, 110, .4, 'sawtooth', .1, 35); for (const z of s.zs) if (hyp(z.px - x, z.py - y) < r + z.r) fort.harm(s, z, d, p || null); },
    shoot(s, x, y, a, d, o = {}) { if (s.bs.length < 260) s.bs.push({ x, y, vx: Math.cos(a) * 1150, vy: Math.sin(a) * 1150, d, t: .62, ...o }); },
    step(s, dt) {
      s.sn -= dt; s.hurt = Math.max(0, s.hurt - dt); const maxHp = p => 100 + p.arm * 50, wave = s.ph === 'wave', humans = s.ps.filter(p => !p.bot);
      if (s.live && s.ps.some(p => p.hk)) s.cheat = 1;
      if (wave) {
        s.wt += dt; if (s.q.length && (s.st -= dt) < 0 && s.zs.length < 75) { fort.spawn(s, s.q.shift()); s.st = Math.max(.12, 1.15 - s.lv * .055) * 4 / s.ps.length * rnd(.5, 1.4); }
        if (!s.q.length && !s.zs.length && s.wt > 2 && s.keep > 0) { s.ph = 'shop'; s.wt = s.live && humans.length ? SHOP : 3; s.sh0 = 0; s.bs = []; const b = 50 + s.lv * 14; for (const p of s.ps) { p.pts += b; p.down = 0; p.hp = maxHp(p); p.bt = rnd(.6, 2.4); } for (const c of s.coins) for (const p of s.ps) p.pts += c[2] / 3 | 0; s.coins = []; const m = WALLS[s.wl][1]; s.seg = s.seg.map(h => Math.max(h, m * .4)); [440, 554, 659].forEach((f, i) => say(s, f, .3 + i * .1, 'triangle', .07)); }
      } else {
        s.sh0 += dt; s.wt -= dt; for (const p of s.ps) { if (p.pid === 'kb' && p.tap && s.sh0 > 1) p.rdy = 1; if (p.bot && (p.bt -= dt) < 0) { p.bt = rnd(.5, 1.5); const L = fort.shop(fort.pub(s), fort.own(p)).filter(i => i.c && i.c <= p.pts), g = L.find(i => i.k === 'gun'), f = L.find(i => i.k === 'fix'), o = f && s.keep < KEEP[s.wl] * .6 ? f : p.gun < 2 ? g : Math.random() < .5 ? L[Math.random() * L.length | 0] : 0; if (o) fort.buy(s, p, o.k); } }
        if (humans.length && s.sh0 > 1.2 && humans.every(p => p.rdy)) s.wt = Math.min(s.wt, .01); if (s.wt <= 0) { fort.wave(s); return; }
      }
      const up = s.ps.filter(p => !p.down);
      for (const p of s.ps) {
        p.cd -= dt; p.nc = Math.max(0, p.nc - dt); p.mc -= dt; p.hit = Math.max(0, p.hit - dt); if (p.down) { p.down -= dt; const f = up.find(o => hyp(o.px - p.px, o.py - p.py) < 62); if (f || p.down <= 0 || p.hk) { p.down = 0; p.hp = maxHp(p) * (f ? .6 : 1); if (!f) { p.px = KX; p.py = KY + 90; } pop(s, 'Back up!', p.px, p.py - 60); say(s, 400, .2, 'triangle', .08, 800); } continue; }
        let x = p.x, y = p.y, h = p.h || p.tap, best = null, m = 640; for (const z of s.zs) { const dx = z.px - p.px, dy = z.py - p.py, d = hyp(dx, dy) - z.r; if (d > 640) continue; const q = d * (1 + Math.abs(adiff(Math.atan2(dy, dx), p.a)) * .28); if (q < m) { m = q; best = z; } }
        if (!wave) { h = 0; if (p.bot || p.pid !== 'kb') { const a = p.post, dx = KX + Math.cos(a) * 165 - p.px, dy = KY + Math.sin(a) * 105 - p.py, d = hyp(dx, dy); x = d > 12 ? dx / d : 0; y = d > 12 ? dy / d : 0; } }
        else if (p.bot) { const dn = s.ps.find(o => o.down && !o.bot && inFort(o.px, o.py)) || s.ps.find(o => o.down && inFort(o.px, o.py)); let a = p.post + Math.sin(s.t * .35 + p.w) * .7; if (best) { const b = Math.atan2((best.py - KY) / HY, (best.px - KX) / HX); a = p.post + adiff(b, p.post) * .55; } let tx = KX + Math.cos(a) * 205, ty = KY + Math.sin(a) * 118; if (dn) { tx = dn.px; ty = dn.py; } const dx = tx - p.px, dy = ty - p.py, d = hyp(dx, dy); x = d > 14 ? dx / d * .8 : 0; y = d > 14 ? dy / d * .8 : 0; h = best && Math.sin(s.t * 2.1 + p.w) > -.45; }
        run(p, x, y, p.hk ? 390 : 285, 10, dt); if (p.ax || p.ay) { p.a = Math.atan2(p.ay, p.ax); let q = .16; for (const z of s.zs) { const a = Math.atan2(z.py - p.py, z.px - p.px), e = Math.abs(adiff(a, p.a)); if (e < q) { q = e; best = z; } } if (q < .16) p.a = Math.atan2(best.py - p.py, best.px - p.px); } else if (best && h) p.a = Math.atan2(best.py - p.py, best.px - p.px); p.px = clamp(p.px, 40, 1560); p.py = clamp(p.py, 100, 862); { const dx = p.px - KX, dy = p.py - KY, d = hyp(dx, dy) || 1; if (d < 84) { p.px = KX + dx / d * 84; p.py = KY + dy / d * 84; } }
        if (p.hp < maxHp(p)) p.hp = Math.min(maxHp(p), p.hp + dt * 2.5);
        if (h && p.cd <= 0) { const g = GUNS[p.gun]; p.cd = g[2] * (p.hk ? .6 : 1); for (let i = 0; i < g[3]; i++) fort.shoot(s, p.px + Math.cos(p.a) * 34, p.py - 6 + Math.sin(p.a) * 34, p.a + rnd(-g[4], g[4]) + (p.bot ? rnd(-.09, .09) * [2.2, 1, .5, .2][s.cpu] : 0), g[1] * (p.hk ? 8 : p.bot ? [.3, .5, .75, 1][s.cpu] : 1), { p, k: p.gun, th: p.gun > 3 ? 5 : 1, t: p.gun === 1 ? .34 : .62 }); if (s.sn <= 0) { s.sn = .07; p.gun > 3 ? say(s, 900, .1, 'sawtooth', .03, 300) : say(s, p.gun === 1 ? 170 : 330, .07, 'square', .035, 90); } }
        for (const c of s.coins) if (c[3] > 0 && hyp(c[0] - p.px, c[1] - p.py) < 56) { c[3] = 0; p.pts += c[2]; pop(s, '+' + c[2], c[0], c[1] - 30, SUN); say(s, 880, .12, 'triangle', .08, 1320); }
      }
      apart(up, 58, .3); for (const c of s.coins) c[3] -= dt; s.coins = s.coins.filter(c => c[3] > 0);
      // machines
      for (let i = 0; i < s.tn; i++) { s.tc[i] -= dt; const [x, y] = TUR[i]; let b = null, m = 400; for (const z of s.zs) { const d = hyp(z.px - x, z.py - y); if (d < m) { m = d; b = z; } } if (b) { s.ta[i] = Math.atan2(b.py - y, b.px - x); if (s.tc[i] <= 0) { s.tc[i] = .3 - s.tl * .07; fort.shoot(s, x + Math.cos(s.ta[i]) * 30, y - 20 + Math.sin(s.ta[i]) * 30, Math.atan2(b.py - y + 20, b.px - x), 8 + s.tl * 8, { k: 9, th: 1 }); } } }
      if (s.zl && (s.zc -= dt) < 0 && s.zs.length) { const L = s.zs.filter(z => hyp(z.px - KX, z.py - KY) < 430).sort((a, b) => hyp(a.px - KX, a.py - KY) - hyp(b.px - KX, b.py - KY)).slice(0, 2 + s.zl * 2); if (L.length) { s.zc = 2.3 - s.zl * .3; let x = KX, y = KY - 96; for (const z of L) { s.zaps.push([x, y, z.px, z.py, .22]); x = z.px; y = z.py; fort.harm(s, z, 28 * s.zl * Math.sqrt(s.hm), null); } say(s, 1300, .18, 'sawtooth', .05, 200); } }
      for (const z of s.zaps) z[4] -= dt; s.zaps = s.zaps.filter(z => z[4] > 0);
      for (const b of s.bs) { b.x += b.vx * dt; b.y += b.vy * dt; b.t -= dt; for (const z of s.zs) if (z.hp > 0 && b.last !== z && Math.abs(z.px - b.x) < z.r + 10 && Math.abs(z.py - b.y) < z.r + 12) { b.last = z; fort.harm(s, z, b.d, b.p); if (--b.th <= 0) { b.t = 0; break; } } } s.bs = s.bs.filter(b => b.t > 0);
      for (const n of s.nades) if ((n.t += dt / .5) >= 1) fort.boom(s, n.u, n.v, 115, 105 * Math.sqrt(s.hm) * (n.p.hk ? 6 : 1), n.p); s.nades = s.nades.filter(n => n.t < 1);
      if (s.mines.length) s.mines = s.mines.filter(([x, y]) => { if (!s.zs.some(z => hyp(z.px - x, z.py - y) < z.r + 14)) return true; fort.boom(s, x, y, 105, 110 * Math.sqrt(s.hm)); return false; });
      // zombies
      const gaps = []; s.seg.forEach((h, i) => { if (h <= 0) gaps.push(SEGS[i]); });
      for (let i = 0; i < s.zs.length; i++) { const a = s.zs[i]; a.sx = a.sy = 0; } for (let i = 0; i < s.zs.length; i++) for (let j = i + 1; j < s.zs.length; j++) { const a = s.zs[i], b = s.zs[j], dx = b.px - a.px, dy = b.py - a.py, r = (a.r + b.r) * .85; if (Math.abs(dx) > r || Math.abs(dy) > r) continue; const d = hyp(dx, dy) || 1; if (d < r) { const o = (r - d) * 5 / d; a.sx -= dx * o; a.sy -= dy * o; b.sx += dx * o; b.sy += dy * o; } }
      for (const z of s.zs) {
        z.cd -= dt; z.hit = Math.max(0, z.hit - dt); let tx = KX, ty = KY, prey = null, m = z.in ? 130 : 170; for (const p of up) { const d = hyp(p.px - z.px, p.py - z.py); if (!p.down && d < m && !!inFort(p.px, p.py) === !!z.in) { m = d; prey = p; } }
        if (prey) { tx = prey.px; ty = prey.py; } else if (!z.in && gaps.length) { let g = null, q = 300; for (const o of gaps) { const d = hyp(o.x - z.px, o.y - z.py); if (d < q) { q = d; g = o; } } if (g && q > 46) { tx = g.x; ty = g.y; } }
        const dx = tx - z.px, dy = ty - z.py, d = hyp(dx, dy) || 1, reach = prey ? z.r + 32 : z.r + 70, go = d > reach ? z.sp : 0; z.f = dx < 0 ? -1 : 1; let nx = z.px + (dx / d * go + z.sx) * dt, ny = z.py + (dy / d * go + z.sy) * dt;
        const now = inFort(nx, ny) ? 1 : 0; if (now !== z.in) { const k = segAt(z.in ? z.px : nx, z.in ? z.py : ny); if (s.seg[k] > 0) { if (!z.in && z.cd <= 0) { z.cd = .8; s.seg[k] -= z.dmg; if (s.wl > 2) fort.harm(s, z, 25, null); if (s.sn <= 0) say(s, 120, .08, 'square', .03, 70); if (s.seg[k] <= 0) { s.seg[k] = 0; burst(s, SEGS[k].x, SEGS[k].y, ['#a8743c', '#9aa0a8', '#7d8ea3', '#c9b27a'][s.wl], 18, 300); s.shake = .2; pop(s, 'Wall down!', SEGS[k].x, SEGS[k].y - 40); say(s, 140, .4, 'sawtooth', .1, 40); } } if (inFort(nx, z.py) ? !z.in : z.in) nx = z.px; if (inFort(nx, ny) ? !z.in : z.in) ny = z.py; if (!!inFort(nx, ny) !== !!z.in) { nx = z.px; ny = z.py; } } else z.in = now; }
        z.px = nx; z.py = ny;
        if (!go && z.cd <= 0) { z.cd = .8; if (prey) { if (!prey.hk) { prey.hp -= z.dmg; prey.hit = .15; if (prey.hp <= 0 && !prey.down) { prey.down = 9; prey.hp = 0; pop(s, prey.nm + ' is down!', prey.px, prey.py - 60, '#ff8f86'); say(s, 300, .4, 'sawtooth', .08, 80); } } } else if (z.in) { s.keep -= z.dmg; s.hurt = .2; if (s.sn <= 0) say(s, 90, .15, 'square', .06, 50); } }
      }
      s.zs = s.zs.filter(z => z.hp > 0); if (s.keep <= 0) { if (s.live && s.ps.some(p => p.hk && !p.bot)) s.keep = 1; else { s.keep = 0; if (!s.end) { s.end = 1; s.shake = .5; burst(s, KX, KY - 30, '#ff8a1e', 50, 640); burst(s, KX, KY - 30, '#5a4636', 26, 420); say(s, 120, .9, 'sawtooth', .16, 28); } } }
      for (const p of s.ps) p.score = p.kills;
    },
    rank: s => by(s, (a, b) => b.kills - a.kills), done: s => s.end || !s.live && s.lv > 6, res: p => p.kills + (p.kills === 1 ? ' zombie' : ' zombies'),
    title(s) { const o = Math.max(0, Math.floor(+mem.get(LS, 'ca-fort') || 0)), b = !s.cheat && s.lv > o; if (b) mem.set(LS, 'ca-fort', String(s.lv)); return 'You reached level ' + s.lv + (b && o ? ', a new best' : o ? '. Best: ' + Math.max(o, 1) : ''); }, end: (p, s) => 'Level ' + s.lv,
    stat: (p, s) => p.down ? 'You are down! A teammate can pick you up' : 'Level ' + s.lv + ', ' + Math.floor(p.pts) + ' points, ' + GUNS[p.gun][0].toLowerCase(), hud: p => Math.floor(p.pts), ready: p => !p.down,
    bg(c) {
      /* hell week, past midnight, on the campus: a walk round the Arch, lamps, and coffee and notes all over the lawn */rr(c, 0, 0, W, H, 0, '#27604f'); const R = L.seed(7), e = (x, y, a, b, f) => L.dot(c, x, y, a, f, b); for (let i = 0; i < 26; i++) e(R() * W, R() * H, 60 + R() * 120, 30 + R() * 50, i % 2 ? '#2c6a57' : '#225647'); c.strokeStyle = '#1e5042'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); for (let i = 0; i < 90; i++) { const x = R() * W, y = 80 + R() * 800; if (Math.abs(x - KX) < HX + 110 && Math.abs(y - KY) < HY + 110) continue; c.moveTo(x - 7, y - 9); c.lineTo(x, y); c.lineTo(x + 5, y - 12); } c.stroke();
      /* the roads that lead in */for (const [x, y, w, h] of [[0, KY - 46, W, 92], [KX - 50, 0, 100, H]]) { rr(c, x - 9, y - 9, w + 18, h + 18, 0, INK); rr(c, x - 4, y - 4, w + 8, h + 8, 0, '#a89a8e'); rr(c, x, y, w, h, 0, '#6a6078'); } rr(c, KX - HX - 72, KY - HY - 66, HX * 2 + 144, HY * 2 + 140, 60, INK); rr(c, KX - HX - 66, KY - HY - 60, HX * 2 + 132, HY * 2 + 128, 55, '#6a6078'); for (let x = 30; x < W; x += 90) if (Math.abs(x - KX) > HX + 90) rr(c, x, KY - 4, 44, 8, 0, '#e8d9a8aa');
      rr(c, KX - HX, KY - HY, HX * 2, HY * 2, 10, INK); c.save(); c.beginPath(); c.roundRect(KX - HX + 5, KY - HY + 5, HX * 2 - 10, HY * 2 - 10, 7); c.clip(); L.pavers(c, KX - HX, KY - HY, HX * 2, HY * 2, 48, '#d9bd97', '#bfa07a'); c.restore();
      for (const [x, y] of [[250, 300], [1350, 300], [250, 700], [1350, 700]]) { const g = c.createRadialGradient(x, y - 40, 6, x, y - 10, 150); g.addColorStop(0, '#ffe9a077'); g.addColorStop(1, '#ffe9a000'); c.fillStyle = g; c.fillRect(x - 160, y - 190, 320, 340); L.place(c, 'lamp', x, y + 20, .95, { on: 1 }); }
      const note = (x, y, a, r) => L.at(c, x, y, 1, () => { rr(c, -15, -15, 40, 50, 2, '#1d1a1633'); L.boxI(c, -18, -23, 38, 48, 3, '#fffdf6', 4); for (let i = 0; i < 4; i++) rr(c, -11, -4 + i * 7, 24, 3, 1, '#b9c3d4'); L.word(c, r, 1, -13, 14, C.red); }, a), cup = (x, y) => { L.dot(c, x - 5, y + 6, 15, '#1d1a1633'); L.ink(c, '#fff6e0', () => c.arc(x, y, 14, 0, TAU), 4); L.dot(c, x, y, 9, '#6b3a1c'); }, book = (x, y, a, f) => L.at(c, x, y, 1, () => { rr(c, -30, -16, 56, 42, 4, '#1d1a1633'); L.boxI(c, -26, -20, 54, 40, 4, f, 4.5); rr(c, -24, -18, 8, 36, 2, '#1d1a1630'); rr(c, -8, -8, 26, 6, 2, '#fff6e0'); rr(c, -8, 3, 18, 4, 2, '#fff6e0'); }, a);
      note(150, 190, -.3, '47%'); note(1440, 210, .25, '49%'); note(430, 800, .5, 'Redo'); note(1180, 820, -.4, '52%'); note(560, 130, .2, '?'); cup(205, 225); cup(1100, 150); cup(470, 845); cup(1480, 640); book(330, 150, .2, C.red); book(1260, 180, -.3, C.blue); book(150, 640, .4, C.ube); book(1330, 820, .15, C.gold); book(300, 560, -.2, C.leaf);
      L.place(c, 'bench', 130, 400, .9); L.place(c, 'bench', 1480, 400, .9); for (const [x, y, r] of [[50, 110, 52], [1548, 120, 54], [46, 850, 54], [1556, 846, 50], [620, 870, 38], [1010, 90, 36], [1120, 872, 36]]) L.bush(c, x, y, r, { a: '#2f7d5c', d: '#22604a' });
    },
    wall(c, s, i) {
      const g = SEGS[i], f = s.seg[i] / WALLS[s.wl][1], x = g.x - g.w / 2, y = g.y - g.h / 2, wide = g.w > g.h, [b, d, l] = [['#b07a3f', '#7d5226', '#d39a58'], ['#a3a9b1', '#6d747d', '#c9ced4'], ['#7f93aa', '#4d5f74', '#b3c4d6'], ['#d8c48e', '#8f7a45', '#fff0bd']][s.wl];
      if (f <= 0) { c.fillStyle = d; for (let k = 0; k < 4; k++) { c.beginPath(); c.arc(g.x + (wide ? (k - 1.5) * 34 : (k % 2 ? 7 : -7)), g.y + (wide ? (k % 2 ? 7 : -5) : (k - 1.5) * 26), 8, 0, TAU); c.fill(); } return; }
      rr(c, x - 3, y - 11, g.w + 6, g.h + 17, 7, INK); rr(c, x + 1, y + 2, g.w - 2, g.h, 5, d); rr(c, x + 1, y - 7, g.w - 2, g.h - 3, 5, b); c.fillStyle = l; const n = wide ? 5 : 4; for (let k = 0; k < n; k++) { if (wide) { const u = x + 4 + k * (g.w - 8) / n; s.wl === 3 ? rr(c, u, y - 16, 16, 15, 3, l) : rr(c, u + 2, y - 4, (g.w - 8) / n - 5, s.wl ? 6 : 17, 3, l); } else { const v = y - 3 + k * (g.h - 6) / n; rr(c, x + 5, v, s.wl === 3 ? 20 : 20, s.wl ? 6 : (g.h - 6) / n - 6, 3, l); } }
      if (f < .7) { c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(g.x - 12, y - 6); c.lineTo(g.x - 2, y + 5); c.lineTo(g.x - 9, y + 12); c.lineTo(g.x + 5, y + 23); if (f < .35) { c.moveTo(g.x + (wide ? 40 : 8), y - 5); c.lineTo(g.x + (wide ? 30 : -4), y + 9); c.lineTo(g.x + (wide ? 44 : 9), y + 20); } c.stroke(); }
    },
    zombie(c, z, t) {
      const r = z.r, k = Math.sin(t * (z.k === 'runner' ? 13 : 7) + z.w), y = z.py - Math.abs(k) * r * .12, [b, d] = z.hit ? ['#fff', '#dfe9c4'] : { walker: ['#a9cf52', '#6f9430'], runner: ['#d6d04a', '#978f22'], brute: ['#6fae6a', '#3f7540'], boss: ['#9a78c9', '#5f4391'] }[z.k]; c.fillStyle = '#0003'; c.beginPath(); c.ellipse(z.px, z.py + r * .95, r * .9, r * .28, 0, 0, TAU); c.fill();
      c.save(); c.translate(z.px, y); c.scale(z.f, 1); c.rotate(k * .07); c.lineCap = 'round'; for (const v of [-.05, .32]) { c.strokeStyle = INK; c.lineWidth = r * .42; c.beginPath(); c.moveTo(r * .5, r * v); c.lineTo(r * 1.35, r * (v - .1 + k * .1)); c.stroke(); c.strokeStyle = d; c.lineWidth = r * .24; c.stroke(); }
      c.fillStyle = INK; c.beginPath(); c.arc(0, 0, r + 3, 0, TAU); c.fill(); c.fillStyle = d; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); c.fillStyle = b; c.beginPath(); c.arc(-r * .06, -r * .1, r * .88, 0, TAU); c.fill(); c.save(); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.clip(); c.fillStyle = z.k === 'brute' ? '#5b6b8c' : '#f2f5f8'; c.fillRect(-r, r * .55, r * 2, r); c.fillStyle = INK; c.fillRect(-r, r * .5, r * 2, r * .07); c.fillStyle = C.red; c.fillRect(r * .22, r * .55, r * .1, r); c.restore(); if (z.k !== 'boss') { c.strokeStyle = INK; c.lineWidth = r * .15; c.beginPath(); for (const [a, b] of [[-.55, -1.18], [-.15, -1.3], [.25, -1.2]]) { c.moveTo(r * a * .8, -r * .86); c.lineTo(r * a, r * b); } c.stroke(); } for (const [x, q] of [[.02, .27], [.56, .2]]) { c.fillStyle = '#5f4a80'; c.beginPath(); c.arc(r * x, -r * .12, r * q * 1.05, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(r * x, -r * .22, r * q, 0, TAU); c.fill(); c.fillStyle = '#e23b2e'; c.beginPath(); c.arc(r * (x + .07), -r * .2, r * .1, 0, TAU); c.fill(); } rr(c, -r * .02, r * .2, r * .62, r * .2, r * .06, INK); rr(c, r * .1, r * .2, r * .13, r * .1, 1, '#fff'); rr(c, r * .36, r * .3, r * .13, r * .1, 1, '#fff'); if (z.k === 'boss') { c.fillStyle = SUN; c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.moveTo(-r * .5, -r * .8); c.lineTo(-r * .55, -r * 1.4); c.lineTo(-r * .2, -r * 1.1); c.lineTo(0, -r * 1.5); c.lineTo(r * .2, -r * 1.1); c.lineTo(r * .55, -r * 1.4); c.lineTo(r * .5, -r * .8); c.closePath(); c.fill(); c.stroke(); } c.restore();
      if (z.hp < z.mh && r > 30) { rr(c, z.px - r, y - r - (z.k === 'boss' ? 62 : 20), r * 2, 10, 5, INK); rr(c, z.px - r + 2, y - r - (z.k === 'boss' ? 60 : 18), Math.max(4, (r * 2 - 4) * z.hp / z.mh), 6, 3, '#f0443a'); }
    },
    keepArt(c, s) {
      const w = s.wl, j = s.hurt ? Math.sin(s.t * 90) * 4 : 0, x = KX + j, y = KY + 52, top = y - 152;
      if (w > 1) for (const u of [-1, 1]) { rr(c, x + u * 92 - 20, top + 34, 40, y - top - 34, 6, INK); rr(c, x + u * 92 - 15, top + 39, 30, y - top - 44, 3, w > 2 ? '#e2cf9a' : '#8ea3ba'); rr(c, x + u * 92 - 15, top + 39, 9, y - top - 44, 3, w > 2 ? '#bda765' : '#5d7188'); rr(c, x + u * 92 - 25, top + 26, 50, 14, 4, INK); rr(c, x + u * 92 - 21, top + 30, 42, 6, 2, C.cream); }
      L.place(c, 'arch', x, y, .68); if (w) for (const u of [-1, 1]) { rr(c, x + u * 50 - 15, y - 96, 30, 62, 3, INK); rr(c, x + u * 50 - 11, y - 92, 22, 54, 2, [0, C.red, C.blue, C.ube][w]); L.star(c, x + u * 50, y - 66, 9, SUN, 0, 2.5); }
      const f = top + 2; if (s.zl) { rr(c, x - 4, f - 34, 8, 38, 3, INK); c.fillStyle = INK; c.beginPath(); c.arc(x, f - 38, 13 + s.zl * 2, 0, TAU); c.fill(); c.fillStyle = s.zaps.length ? '#fff' : '#6fe0ff'; c.beginPath(); c.arc(x, f - 38, 9 + s.zl * 2, 0, TAU); c.fill(); } else { rr(c, x - 3, f - 34, 6, 38, 2, INK); c.fillStyle = SUN; c.strokeStyle = INK; c.lineWidth = 4; c.lineJoin = 'round'; c.beginPath(); c.moveTo(x + 3, f - 34); c.lineTo(x + 36, f - 25 + Math.sin(s.t * 4) * 3); c.lineTo(x + 3, f - 14); c.closePath(); c.stroke(); c.fill(); }
      const h = s.keep / KEEP[w]; rr(c, KX - 62, KY + 62, 124, 18, 9, INK); if (h > 0) rr(c, KX - 58, KY + 66, Math.max(10, 116 * h), 10, 5, h < .35 ? '#f0443a' : '#4dd06f');
    },
    draw(c, s) {
      for (const [x, y] of s.mines) { c.fillStyle = INK; c.beginPath(); c.arc(x, y, 13, 0, TAU); c.fill(); c.fillStyle = Math.sin(s.t * 6 + x) > 0 ? '#f0443a' : '#7a2620'; c.beginPath(); c.arc(x, y - 2, 5, 0, TAU); c.fill(); }
      for (const [x, y, v, t] of s.coins) { if (t < 3 && t % .4 < .14) continue; const r = v > 50 ? 22 : 15; c.fillStyle = INK; c.beginPath(); c.arc(x, y, r + 3, 0, TAU); c.fill(); c.fillStyle = SUN; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); rr(c, x - 3, y - r * .5, 6, r, 2, '#c98f00'); }
      for (let i = 0; i < 4; i++) fort.wall(c, s, i); for (let i = 8; i < 14; i++) fort.wall(c, s, i);
      const A = [[KY + 40, () => fort.keepArt(c, s)], [KY + HY, () => { for (let i = 4; i < 8; i++) fort.wall(c, s, i); }]]; for (const z of s.zs) A.push([z.py, () => fort.zombie(c, z, s.t)]);
      TUR.forEach(([x, y], i) => { if (i < s.tn || s.wl > 2) A.push([y + 12, () => { rr(c, x - 27, y - 24, 54, 54, 12, INK); rr(c, x - 22, y - 19, 44, 44, 9, s.wl > 2 ? '#d8c48e' : '#8f9aa6'); if (i >= s.tn) return; c.save(); c.translate(x, y - 14); c.rotate(s.ta[i]); for (const v of s.tl > 1 ? [-9, 0, 9] : s.tl ? [-7, 7] : [0]) { rr(c, 4, v - 6, 38, 12, 4, INK); rr(c, 6, v - 3, 33, 6, 2, '#dfe6ee'); } c.restore(); c.fillStyle = INK; c.beginPath(); c.arc(x, y - 14, 19, 0, TAU); c.fill(); c.fillStyle = ['#ff8a1e', '#f0443a', '#8b5cf6'][s.tl]; c.beginPath(); c.arc(x, y - 14, 14, 0, TAU); c.fill(); }]); });
      for (const p of s.ps) A.push([p.py, () => { feet(c, p); if (!p.down) { const g = p.gun, L = [30, 34, 42, 46, 50][g], T = [9, 15, 11, 18, 16][g], F = ['#dfe6ee', '#c98a4b', '#8f9aa6', '#ffc917', '#6fe0ff'][g]; const gun = () => { c.save(); c.translate(p.px, p.py + 8); c.rotate(p.a); rr(c, 14, -T / 2 - 3, L + 6, T + 6, 5, INK); rr(c, 17, -T / 2, L, T, 3, F); if (g === 3) for (const v of [-4, 2]) rr(c, 26, v, L - 10, 2, 0, INK); c.restore(); }; if (Math.sin(p.a) < 0) gun(); buddy(c, p.px, p.py - 4, 31, p.ci, { lx: Math.cos(p.a), ly: Math.sin(p.a), happy: s.ph === 'shop' }); if (Math.sin(p.a) >= 0) gun(); if (p.arm) { c.strokeStyle = ['#9aa6b2', '#dfe6ee', SUN][p.arm - 1]; c.lineWidth = 6; c.beginPath(); c.arc(p.px, p.py - 4, 34, Math.PI * 1.15, Math.PI * 1.85); c.stroke(); } const f = p.hp / (100 + p.arm * 50); if (f < .98) { rr(c, p.px - 28, p.py + 34, 56, 10, 5, INK); rr(c, p.px - 26, p.py + 36, Math.max(4, 52 * f), 6, 3, f < .35 ? '#f0443a' : '#4dd06f'); } } else { buddy(c, p.px, p.py + 4, 29, p.ci, { ko: 1 }); c.strokeStyle = SUN; c.lineWidth = 6; c.beginPath(); c.arc(p.px, p.py + 2, 42, -Math.PI / 2, -Math.PI / 2 + TAU * p.down / 9); c.stroke(); } name(c, p, 62); }]);
      A.sort((a, b) => a[0] - b[0]); for (const a of A) a[1]();
      c.lineCap = 'round'; for (const b of s.bs) { const l = b.k === 4 ? .05 : .018; c.strokeStyle = b.k === 4 ? '#6fe0ff' : b.k === 9 ? '#ffb45e' : '#fff3b0'; c.lineWidth = b.k === 4 ? 8 : 5; c.beginPath(); c.moveTo(b.x - b.vx * l, b.y - b.vy * l); c.lineTo(b.x, b.y); c.stroke(); }
      for (const n of s.nades) { const x = n.x + (n.u - n.x) * n.t, y = n.y + (n.v - n.y) * n.t - Math.sin(n.t * Math.PI) * 90; c.fillStyle = INK; c.beginPath(); c.arc(x, y, 14, 0, TAU); c.fill(); c.fillStyle = '#4dd06f'; c.beginPath(); c.arc(x, y, 10, 0, TAU); c.fill(); rr(c, x - 3, y - 20, 6, 9, 2, SUN); }
      for (const [x, y, u, v, t] of s.zaps) { for (const [w, f] of [[9, '#6fe0ff88'], [4, '#fff']]) { c.strokeStyle = f; c.lineWidth = w; c.beginPath(); c.moveTo(x, y); for (let k = 1; k < 5; k++) c.lineTo(x + (u - x) * k / 5 + Math.sin(k * 7 + x + (t * 20 | 0)) * 16, y + (v - y) * k / 5 + Math.cos(k * 9 + y + (t * 20 | 0)) * 16); c.lineTo(u, v); c.stroke(); } }
      if (!s.live) return; if (s.ph === 'wave') { if (s.wt < 2 && s.t > 1.2 || s.wt < 1.6 && s.lv < 2) label(c, 'Level ' + s.lv + (s.lv % 5 ? '' : ': boss!'), W / 2, 200, 84, SUN); label(c, 'Level ' + s.lv + '   Zombies left: ' + (s.q.length + s.zs.length), W / 2, H - 20, 28); return; }
      const ph = s.ps.some(p => !p.bot && p.pid !== 'kb'), wait = s.ps.some(p => !p.bot && !p.rdy); label(c, 'Level ' + s.lv + ' cleared!', W / 2, 160, 84, SUN); label(c, (ph ? 'The shop is open on your phone.  ' : '') + 'Level ' + (s.lv + 1) + ' in ' + Math.ceil(s.wt) + ' s', W / 2, 232, 34); if (ph && wait) label(c, 'Tap Ready to go sooner', W / 2, H - 20, 28);
    } };
  return { paint, trails, potato, soccer, fort };
};
