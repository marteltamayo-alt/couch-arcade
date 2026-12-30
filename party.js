// Five more party games. Each one has the same shape as the games in index.html:
// init, step, rank, done, stat (phone text), hud, ready (button lit), bg (still picture), draw.
const Party = ({ W, H, TAU, rnd, clamp, adiff, COL, buddy, label, rr, burst, pop, say, mem, LS }) => {
  const X0 = 50, X1 = 1550, Y0 = 84, Y1 = 856, INK = '#1d1a16', SUN = '#ffc917';
  const sheet = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
  const by = (s, f) => [...s.ps].sort(f), hyp = Math.hypot;
  const near = (p, list) => { let b = null, m = 1e9; for (const o of list) if (o !== p) { const d = hyp(o.px - p.px, o.py - p.py); if (d < m) { m = d; b = o; } } return [b, m]; };
  const apart = (list, r, bounce) => { for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) { const a = list[i], b = list[j], dx = b.px - a.px, dy = b.py - a.py, d = hyp(dx, dy) || 1; if (d >= r) continue; const o = (r - d) / 2, nx = dx / d, ny = dy / d; a.px -= nx * o; a.py -= ny * o; b.px += nx * o; b.py += ny * o; const v = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny; if (v > 0) { a.vx -= nx * v * bounce; a.vy -= ny * v * bounce; b.vx += nx * v * bounce; b.vy += ny * v * bounce; } } };
  const run = (p, x, y, sp, grip, dt) => { const g = 1 - Math.exp(-grip * dt); p.vx += (x * sp - p.vx) * g; p.vy += (y * sp - p.vy) * g; p.px += p.vx * dt; p.py += p.vy * dt; if (hyp(x, y) > .15) p.a = Math.atan2(y, x); };
  const wall = (p, r) => { p.px = clamp(p.px, X0 + r, X1 - r); p.py = clamp(p.py, Y0 + r, Y1 - r); };
  const feet = (c, p, f = '#0003') => { c.fillStyle = f; c.beginPath(); c.ellipse(p.px - 4, p.py + 30, 30, 10, 0, 0, TAU); c.fill(); };
  const name = (c, p, up = 62) => { if (!p.bot) label(c, p.nm, p.px, p.py - (p.ci === 1 ? up + 22 : up), 24); };
  const humansOut = s => s.live && s.ps.some(p => !p.bot) && s.ps.every(p => p.bot || p.out);
  const circleStart = s => s.ps.forEach((p, i) => { const a = i / s.ps.length * TAU + .5; Object.assign(p, { px: 800 + Math.cos(a) * 520, py: 470 + Math.sin(a) * 270, a: a + Math.PI, vx: 0, vy: 0 }); });

  /* ---------- Paint party ---------- */
  const PC = 10, PW = (X1 - X0) / PC, PH = Math.floor((Y1 - Y0) / PC), PTIME = 60;
  const paint = { name: 'Paint party', how: 'Cover the floor in your colour. Splat to blast rivals. Most paint wins.', btn: 'Splat', ctl: 'stick', bgc: '#c9682c', hold: 1,
    init(s) { s.g2 = new Int8Array(PW * PH).fill(-1); s.cv = sheet(); s.pc = s.cv.getContext('2d'); s.pc.beginPath(); s.pc.roundRect(X0, Y0, X1 - X0, Y1 - Y0, 6); s.pc.clip(); s.gift = null; s.gt = 5; circleStart(s); s.ps.forEach((p, i) => Object.assign(p, { i, own: 0, ch: .4, daze: 0, big: 0, fast: 0, was: p.ci, tx: p.px, ty: p.py, tT: 0, skill: rnd(.8, 1) })); s.ps.forEach(p => paint.dab(s, p, p.px, p.py, 60)); },
    dab(s, p, x, y, r) {
      const c = s.pc; c.fillStyle = COL[p.ci][0]; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
      const a = Math.max(0, Math.floor((x - r - X0) / PC)), b = Math.min(PW - 1, Math.floor((x + r - X0) / PC)), t = Math.max(0, Math.floor((y - r - Y0) / PC)), u = Math.min(PH - 1, Math.floor((y + r - Y0) / PC));
      for (let j = t; j <= u; j++) for (let i = a; i <= b; i++) { const dx = X0 + (i + .5) * PC - x, dy = Y0 + (j + .5) * PC - y; if (dx * dx + dy * dy > r * r) continue; const k = j * PW + i, o = s.g2[k]; if (o === p.i) continue; if (o >= 0) s.ps[o].own--; s.g2[k] = p.i; p.own++; }
    },
    at: (s, x, y) => { const i = Math.floor((x - X0) / PC), j = Math.floor((y - Y0) / PC); return i < 0 || j < 0 || i >= PW || j >= PH ? -2 : s.g2[j * PW + i]; },
    step(s, dt) {
      if (!s.gift && (s.gt -= dt) < 0) { s.gift = { x: rnd(200, 1400), y: rnd(200, 740), k: Math.random() < .5 ? 'big' : 'fast' }; }
      for (const p of s.ps) {
        if (p.ci !== p.was) { p.was = p.ci; s.pc.fillStyle = COL[p.ci][0]; s.g2.forEach((o, k) => { if (o === p.i) { s.pc.beginPath(); s.pc.arc(X0 + (k % PW + .5) * PC, Y0 + (Math.floor(k / PW) + .5) * PC, 9, 0, TAU); s.pc.fill(); } }); }
        p.ch = Math.min(1, p.ch + dt / (p.hk ? .8 : 4)); p.big = Math.max(0, p.big - dt); p.fast = Math.max(0, p.fast - dt); let x = p.x, y = p.y, t = p.tap;
        if (p.daze > 0) { p.daze -= dt; run(p, 0, 0, 0, 3, dt); wall(p, 30); continue; }
        if (p.bot) {
          p.tT -= dt; if (p.tT < 0 || hyp(p.tx - p.px, p.ty - p.py) < 40) { let m = -1e9; for (let i = 0; i < 9; i++) { const a = p.a + rnd(-2.2, 2.2), d = rnd(120, 420), u = clamp(p.px + Math.cos(a) * d, X0 + 30, X1 - 30), v = clamp(p.py + Math.sin(a) * d, Y0 + 30, Y1 - 30); let q = 0; for (let k = 1; k < 6; k++) { const o = paint.at(s, p.px + (u - p.px) * k / 5, p.py + (v - p.py) * k / 5); q += o === p.i ? 0 : o < 0 ? 1.1 : 1; } q += rnd(0, 1.2); if (q > m) { m = q; p.tx = u; p.ty = v; } } if (s.gift && Math.random() < .5) { p.tx = s.gift.x; p.ty = s.gift.y; } p.tT = rnd(.6, 1.4); }
          const a = Math.atan2(p.ty - p.py, p.tx - p.px); x = Math.cos(a) * p.skill; y = Math.sin(a) * p.skill; const [, d] = near(p, s.ps); if (p.ch >= 1 && (d < 130 ? Math.random() < dt * 3 : Math.random() < dt * .25)) t = 1;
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
      rr(c, 0, 0, W, H, 0, '#c9682c'); for (let i = 0; i < 9; i++) { c.fillStyle = i % 2 ? '#bf5f25' : '#cf7034'; c.fillRect(0, i * 100, W, 100); c.fillStyle = '#a9511d'; c.fillRect(0, i * 100, W, 4); for (let k = 0; k < 4; k++) c.fillRect((k * 460 + i * 190) % W, i * 100, 4, 100); }
      rr(c, X0 - 14, Y0 + 2, X1 - X0 + 22, Y1 - Y0 + 14, 14, '#8f4316'); rr(c, X0 - 8, Y0 - 8, X1 - X0 + 16, Y1 - Y0 + 16, 12, '#e6ddcb'); rr(c, X0, Y0, X1 - X0, Y1 - Y0, 6, '#fbf6ea'); c.strokeStyle = '#ece3d0'; c.lineWidth = 5; c.beginPath(); for (const x of [425, 800, 1175]) { c.moveTo(x, Y0); c.lineTo(x, Y1); } c.moveTo(X0, 470); c.lineTo(X1, 470); c.stroke();
    },
    draw(c, s) {
      c.drawImage(s.cv, X0, Y0, X1 - X0, Y1 - Y0, X0, Y0, X1 - X0, Y1 - Y0);
      if (s.gift) { const g = s.gift, b = Math.sin(s.t * 5) * 4; c.fillStyle = '#0002'; c.beginPath(); c.ellipse(g.x, g.y + 34, 26, 8, 0, 0, TAU); c.fill(); c.save(); c.translate(g.x, g.y + b); rr(c, -26, -20, 52, 46, 8, INK); rr(c, -21, -15, 42, 36, 5, SUN); if (g.k === 'big') { c.rotate(.6); rr(c, -5, -34, 10, 36, 4, '#8f4316'); rr(c, -13, 0, 26, 9, 3, INK); rr(c, -11, 8, 22, 15, 4, '#f0443a'); } else { c.fillStyle = INK; c.beginPath(); c.moveTo(6, -14); c.lineTo(-12, 6); c.lineTo(-1, 6); c.lineTo(-6, 20); c.lineTo(12, -2); c.lineTo(1, -2); c.closePath(); c.fill(); } c.restore(); }
      for (const p of by(s, (a, b) => a.py - b.py)) { feet(c, p); buddy(c, p.px, p.py - 4, 34, p.ci, { lx: Math.cos(p.a), ly: Math.sin(p.a), ko: p.daze > 0, happy: p.big || p.fast }); name(c, p, 66); }
      if (s.live) { const l = Math.max(0, Math.ceil(PTIME - s.t)); if (l < 11) label(c, String(l), W / 2, 200, 110, SUN); else label(c, l + ' s', W / 2, H - 20, 28); }
    } };

  /* ---------- Noodle trails ---------- */
  const TC = 5, TW = (X1 - X0) / TC, TH = Math.ceil((Y1 - Y0) / TC), TR = 5;
  const trails = { name: 'Noodle trails', how: 'Never touch a noodle. Jump when trapped. Outlast the rest.', btn: 'Jump', ctl: 'steer', bgc: '#17293a', hold: 1,
    init(s) { s.round = 0; s.ps.forEach(p => p.score = 0); trails.next(s); },
    next(s) {
      s.round++; s.rt = 0; s.gap = 0; s.tie = 0; s.own = new Uint8Array(TW * TH); s.when = new Float32Array(TW * TH); s.lo ||= sheet(); s.hi ||= sheet(); for (const c of [s.lo, s.hi]) c.getContext('2d').clearRect(0, 0, W, H);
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
          if ((p.th -= dt) < 0) { p.th = .05; let m = -1; const far = a => { for (let d = 16; d < 300; d += 9) if (trails.hit(s, p, p.px + Math.cos(p.a + a) * d, p.py + Math.sin(p.a + a) * d)) return d; return 300; }, front = far(0); for (const a of [0, .3, -.3, .7, -.7, 1.2, -1.2, 1.8, -1.8]) { const d = a ? far(a) : front, q = Math.min(d, 260) - Math.abs(a) * 22 + (Math.sign(a) === Math.sign(p.st) ? 14 : 0); if (q > m) { m = q; p.want = a; } } p.st = clamp(p.want * 3, -1, 1); p.stuck = front < 46 && m < 120; }
          st = p.st; if (p.stuck && !p.cd && Math.random() < dt * 22) t = 1;
        }
        p.a += st * 3 * dt; if (t && !p.cd) { p.cd = p.hk ? .8 : 3.2; p.air = .5; say(s, 260, .2, 'triangle', .1, 620); }
        const ox = p.px, oy = p.py; p.px += Math.cos(p.a) * v * dt; p.py += Math.sin(p.a) * v * dt; p.hole -= dt; if (p.hole < -.26) p.hole = rnd(1.6, 3);
        if (p.hk) { if (p.px < X0 + 9) p.px = X1 - 10; else if (p.px > X1 - 9) p.px = X0 + 10; if (p.py < Y0 + 9) p.py = Y1 - 10; else if (p.py > Y1 - 9) p.py = Y0 + 10; }
        const edge = p.px < X0 + 8 || p.px > X1 - 8 || p.py < Y0 + 8 || p.py > Y1 - 8; let dead = edge; if (!dead && !p.air) for (const a of [0, .7, -.7]) if (trails.hit(s, p, p.px + Math.cos(p.a + a) * 11, p.py + Math.sin(p.a + a) * 11) === 1) dead = 1;
        if (dead && !p.hk) { p.out = .01; burst(s, p.px, p.py, COL[p.ci][0], 26, 380); s.shake = .2; say(s, 200, .35, 'sawtooth', .1, 45); for (const o of s.ps) if (!o.out) { o.score++; if (!o.bot) pop(s, '+1', o.px, o.py - 34); } continue; }
        if (p.air || p.hole < 0 || hyp(p.px - ox, p.py - oy) > 60) continue;
        for (const [c, w, f] of [[L, 21, COL[p.ci][1]], [U, 13, COL[p.ci][0]]]) { c.strokeStyle = f; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(ox, oy); c.lineTo(p.px, p.py); c.stroke(); }
        for (let y = -7; y <= 7; y += TC) for (let x = -7; x <= 7; x += TC) if (x * x + y * y < 60) { const k = trails.cell(s, p.px + x, p.py + y); if (k >= 0 && !(s.own[k] && s.own[k] !== p.i + 1)) { s.own[k] = p.i + 1; s.when[k] = s.rt; } }
      }
      const up = s.ps.filter(p => !p.out); if (up.length > 1 && up.every(p => p.hk) && (s.tie += dt) > 14) { s.gap = .01; for (const p of up) p.score++; pop(s, 'Draw!', 800, 330, SUN); }
      if (up.length < 2) { s.gap = .01; if (up[0]) { up[0].score++; pop(s, up[0].nm + ' survives', 800, 330, SUN); say(s, 520, .4, 'triangle', .12, 1040); } }
    },
    rank: s => by(s, (a, b) => b.score - a.score || (a.out ? 1 : 0) - (b.out ? 1 : 0)), done: s => s.end,
    stat: (p, s) => (p.out ? 'Out until next round. ' : '') + p.score + (p.score === 1 ? ' point' : ' points') + ', round ' + s.round + '/' + TR, hud: p => p.score, ready: p => !p.out && !p.cd,
    bg(c) { rr(c, 0, 0, W, H, 0, '#17293a'); rr(c, X0 - 16, Y0 - 16, X1 - X0 + 32, Y1 - Y0 + 32, 30, '#0f1d2a'); rr(c, X0 - 10, Y0 - 10, X1 - X0 + 20, Y1 - Y0 + 20, 24, '#f4f1ea'); rr(c, X0 - 3, Y0 - 3, X1 - X0 + 6, Y1 - Y0 + 6, 16, '#f0443a'); rr(c, X0, Y0, X1 - X0, Y1 - Y0, 14, '#22384c'); c.save(); c.beginPath(); c.roundRect(X0, Y0, X1 - X0, Y1 - Y0, 14); c.clip(); c.fillStyle = '#274158'; for (let j = 0; j < 9; j++) for (let i = 0; i < 16; i++) if ((i + j) % 2) c.fillRect(X0 + i * 96, Y0 + j * 96, 96, 96); c.restore(); },
    draw(c, s) {
      c.save(); c.translate(-3, 5); c.globalAlpha = .3; c.drawImage(s.lo, 0, 0); c.restore(); c.drawImage(s.lo, 0, 0); c.drawImage(s.hi, 0, 0);
      for (const p of s.ps) { if (p.out) continue; const u = p.air ? Math.sin((1 - p.air / .5) * Math.PI) : 0; if (u) { c.fillStyle = '#0006'; c.beginPath(); c.ellipse(p.px, p.py + 6, 20, 9, 0, 0, TAU); c.fill(); }
        if (s.rt < 1.1) { c.save(); c.translate(p.px, p.py); c.rotate(p.a); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(66, 0); c.lineTo(40, -14); c.lineTo(40, 14); c.closePath(); c.fill(); c.restore(); }
        buddy(c, p.px, p.py - u * 42, 20 + u * 8, p.ci, { lx: Math.cos(p.a), ly: Math.sin(p.a), happy: u > 0 }); if (!p.bot) label(c, p.nm, p.px, p.py - 48 - u * 42 - (p.ci === 1 ? 14 : 0), 22); }
      if (s.live) label(c, 'Round ' + s.round + ' of ' + TR, W / 2, H - 20, 28);
    } };

  /* ---------- Hot potato ---------- */
  const TABLES = [[430, 300, 74], [1170, 300, 74], [800, 470, 92], [430, 640, 74], [1170, 640, 74]], HR = 3;
  const potato = { name: 'Hot potato', how: 'Pass the potato before it blows. Last one standing wins.', btn: 'Dash', ctl: 'stick', bgc: '#b9442f', hold: 1,
    init(s) { s.round = 0; s.ps.forEach(p => p.score = 0); potato.next(s); },
    next(s) { s.round++; s.rt = 0; s.gap = 0; s.tie = 0; circleStart(s); s.ps.forEach(p => Object.assign(p, { out: 0, cd: 0, ds: 0, safe: 0, skill: rnd(.86, 1), w: rnd(0, 9) })); s.hot = []; s.wait = 1; },
    light(s) { const up = s.ps.filter(p => !p.out && !s.hot.some(h => h.p === p)), want = s.ps.filter(p => !p.out).length > 6 ? 3 : s.ps.filter(p => !p.out).length > 4 ? 2 : 1, pool = up.filter(p => !p.hk); while (s.hot.length < want && pool.length) { const p = pool.splice(Math.random() * pool.length | 0, 1)[0], T = rnd(7, 12); s.hot.push({ p, t: T, T, tick: 0 }); pop(s, 'Hot potato!', p.px, p.py - 90, SUN); say(s, 700, .2, 'square', .07, 350); } },
    step(s, dt) { const n = humansOut(s) ? 3 : 1; for (let i = 0; i < n; i++) potato.move(s, dt); },
    move(s, dt) {
      s.rt += dt; const up = s.ps.filter(p => !p.out); if (!s.gap && (s.wait -= dt) < 0) potato.light(s);
      for (const p of s.ps) {
        if (p.out) { p.out += dt; continue; } p.cd = Math.max(0, p.cd - dt); p.ds = Math.max(0, p.ds - dt); p.safe = Math.max(0, p.safe - dt); const mine = s.hot.find(h => h.p === p); let x = p.x, y = p.y, t = p.tap;
        if (p.bot) {
          let a, go = 1; if (mine) { const [o, d] = near(p, up.filter(o => !o.safe && !s.hot.some(h => h.p === o))); a = o ? Math.atan2(o.py + o.vy * .25 - p.py, o.px + o.vx * .25 - p.px) : p.a; if (d < 210 && Math.random() < dt * 2.5) t = 1; }
          else { const [h, d] = near(p, s.hot.map(h => h.p)); if (h && d < 390) { let fx = (p.px - h.px) / d, fy = (p.py - h.py) / d; fx += (p.px < 210 ? 1 : p.px > 1390 ? -1 : 0) * 1.3; fy += (p.py < 220 ? 1 : p.py > 730 ? -1 : 0) * 1.3; a = Math.atan2(fy, fx) + Math.sin(s.rt * 1.7 + p.w) * .5; if (d < 135 && Math.random() < dt * 2.5) t = 1; } else { a = Math.sin(s.rt * .5 + p.w) * 3 + p.w; go = .55; if (p.px < 180 || p.px > 1420 || p.py < 190 || p.py > 750) a = Math.atan2(470 - p.py, 800 - p.px); } }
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
      rr(c, 0, 0, W, H, 0, '#b9442f'); rr(c, X0 - 14, Y0 - 14, X1 - X0 + 28, Y1 - Y0 + 28, 22, '#8c2f1f'); rr(c, X0, Y0, X1 - X0, Y1 - Y0, 12, '#ffe3b8'); c.save(); c.beginPath(); c.roundRect(X0, Y0, X1 - X0, Y1 - Y0, 12); c.clip(); c.fillStyle = '#f9cf94'; for (let j = 0; j < 11; j++) for (let i = 0; i < 21; i++) if ((i + j) % 2) c.fillRect(X0 + i * 75, Y0 + j * 75, 75, 75); c.restore();
      TABLES.forEach(([x, y, r], i) => { const o = (r, f, dx = 0, dy = 0) => { c.fillStyle = f; c.beginPath(); c.arc(x + dx, y + dy, r, 0, TAU); c.fill(); }; o(r + 2, '#0000002b', -8, 14); o(r, '#8a4a22', 0, 7); o(r, '#a85f2e'); o(r - 9, '#bd6f38'); o(r * .56, '#d8d2c4', -2, 4); o(r * .56, '#fff'); o(r * .42, ['#e9f4ff', '#ffeef6', '#fff3c9'][i % 3]); if (i === 2) { for (const [u, v, f] of [[-14, -6, '#f0443a'], [14, -8, '#2fb457'], [0, 14, '#ff8a1e']]) o(12, f, u, v); } else { o(r * .2, i % 2 ? '#2fb457' : '#f0443a'); } });
    },
    draw(c, s) {
      for (const p of s.ps) if (p.out && p.out < .5) buddy(c, p.px, p.py, 36 * (1 - p.out * 2), p.ci, { ko: 1 });
      for (const p of by(s, (a, b) => a.py - b.py)) { if (p.out) continue; const h = s.hot.find(h => h.p === p); if (h) { c.fillStyle = '#f0443a' + (h.beat > .5 ? '88' : '44'); c.beginPath(); c.arc(p.px, p.py, 56 + h.beat * 8, 0, TAU); c.fill(); } feet(c, p); buddy(c, p.px, p.py, 36, p.ci, { lx: Math.cos(p.a), ly: Math.sin(p.a), happy: !h && p.ds > 0 }); const low = p.py < 215; name(c, p, h && !low ? 126 : 66);
        if (h) { const hot = 1 - h.t / h.T, k = 1 + h.beat * .16; c.save(); c.translate(p.px, low ? p.py + 66 : p.py - (p.ci === 1 ? 102 : 76)); c.scale(k, k); c.rotate(Math.sin(s.t * 14) * .08); c.fillStyle = INK; c.beginPath(); c.ellipse(0, 0, 35, 27, .2, 0, TAU); c.fill(); c.fillStyle = `rgb(${185 + hot * 60},${125 - hot * 70},${65 - hot * 30})`; c.beginPath(); c.ellipse(0, 0, 30, 22, .2, 0, TAU); c.fill(); c.fillStyle = '#0003'; for (const [u, v] of [[-14, -4], [8, 8], [12, -8], [-4, 9]]) { c.beginPath(); c.ellipse(u, v, 3.5, 2.5, .4, 0, TAU); c.fill(); } c.strokeStyle = INK; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(14, -20); c.quadraticCurveTo(20, -36, 32, -34); c.stroke(); c.fillStyle = h.beat > .4 ? '#fff' : SUN; c.beginPath(); c.arc(34, -35, 7 + h.beat * 5, 0, TAU); c.fill(); c.restore(); } }
      if (s.live) label(c, 'Round ' + s.round + ' of ' + HR, W / 2, H - 20, 28);
    } };

  /* ---------- Sofa soccer ---------- */
  const FX0 = 110, FX1 = 1490, GY0 = 325, GY1 = 615, NET = 72, BR = 27, GOALS = 5, STIME = 120, TEAM = [['#f0443a', 'Red team'], ['#1f5cff', 'Blue team']], CUT = [[FX0, Y0, 1, 1], [FX1, Y0, -1, 1], [FX0, Y1, 1, -1], [FX1, Y1, -1, -1]];
  const soccer = { name: 'Sofa soccer', how: 'Two teams, one ball. Bump it or kick it. First to ' + GOALS + ' goals wins.', btn: 'Kick', ctl: 'stick', bgc: '#2c8f45', hold: 1, even: 1,
    init(s) { s.sc = [0, 0]; s.ps.forEach((p, i) => Object.assign(p, { tm: i % 2, goals: 0, cd: 0, kick: 0, skill: rnd(.84, .96) })); soccer.kickoff(s, 0); },
    kickoff(s, side) { s.ball = { px: 800 + (side ? (side > 0 ? 110 : -110) : 0), py: 470, vx: 0, vy: 0, r: 0 }; s.gap = 0; const c = [0, 0], n = [0, 1].map(t => s.ps.filter(p => p.tm === t).length); for (const p of s.ps) { const k = c[p.tm]++, row = k % 2, d = p.tm ? 1 : -1; p.px = 800 + d * (row ? 480 : 250); p.py = 470 + (n[p.tm] < 2 ? 0 : (k - (n[p.tm] - 1) / 2) * 150); p.vx = p.vy = 0; p.a = p.tm ? Math.PI : 0; } },
    step(s, dt) {
      const b = s.ball; for (const p of s.ps) {
        p.cd = Math.max(0, p.cd - dt); p.kick = Math.max(0, p.kick - dt); let x = p.x, y = p.y, t = p.tap; const dir = p.tm ? -1 : 1, gx = p.tm ? FX0 : FX1, dx = b.px - p.px, dy = b.py - p.py, d = hyp(dx, dy) || 1;
        if (p.bot) {
          const mates = s.ps.filter(o => o.tm === p.tm).sort((a, c) => hyp(a.px - b.px, a.py - b.py) - hyp(c.px - b.px, c.py - b.py)), role = mates.indexOf(p), fx = b.px + b.vx * .22, fy = b.py + b.vy * .22; let tx, ty;
          if (role === 0) { const g = Math.atan2(470 - fy, gx - fx), behind = (p.px - fx) * dir < 10; tx = fx - Math.cos(g) * (behind ? 42 : 100); ty = fy - Math.sin(g) * (behind ? 42 : 0) + (behind ? 0 : (p.py < fy ? -80 : 80)); if (d < 92 && dx * dir > -8 && Math.random() < dt * 7) t = 1; }
          else if (role === mates.length - 1) { const own = p.tm ? FX1 : FX0; tx = own + (fx - own) * .5; ty = 470 + (fy - 470) * .5; if (d < 90 && dx * dir > -20 && Math.random() < dt * 8) t = 1; } else { tx = fx + dir * 200; ty = 470 + (fy < 470 ? 1 : -1) * 170 + (role - 1) * 60; }
          const q = hyp(tx - p.px, ty - p.py) || 1, m = Math.min(1, q / 50) * p.skill; x = (tx - p.px) / q * m; y = (ty - p.py) / q * m;
        }
        run(p, x, y, p.hk ? 400 : 300, 8, dt); p.px = clamp(p.px, FX0 - (p.py > GY0 + 30 && p.py < GY1 - 30 ? 40 : -34), FX1 + (p.py > GY0 + 30 && p.py < GY1 - 30 ? 40 : -34)); p.py = clamp(p.py, Y0 + 34, Y1 - 34);
        for (const [cx, cy, ux, uy] of CUT) { const k = ((p.px - cx) * ux + (p.py - cy) * uy) / Math.SQRT2, m = 78; if (k < m) { p.px += ux * (m - k) / Math.SQRT2; p.py += uy * (m - k) / Math.SQRT2; } }
        if (t && !p.cd && !s.gap) { p.cd = p.hk ? .15 : .55; p.kick = .18; if (d < (p.hk ? 190 : 104)) { let a = Math.atan2(dy, dx); if (hyp(x, y) > .3) a += adiff(Math.atan2(y, x), a) * .55; const g = Math.atan2(470 - b.py, gx - b.px), q = adiff(g, a); if (p.bot) { if (Math.abs(q) < 1.3) a = Math.atan2(470 + rnd(-125, 125) - b.py, gx - b.px); a += rnd(-.13, .13); } else if (Math.abs(q) < (p.hk ? 3 : .6)) a += q * (p.hk ? 1 : .6); const v = p.hk ? 1400 : 1000; b.vx = Math.cos(a) * v; b.vy = Math.sin(a) * v; b.last = p; burst(s, b.px, b.py, '#fff', 8, 200); say(s, 170, .14, 'square', .1, 60); } }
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
      rr(c, 0, 0, W, H, 0, '#2c8f45'); rr(c, X0 - 20, Y0 - 16, X1 - X0 + 40, Y1 - Y0 + 32, 26, '#237a39');
      for (const [x, k] of [[FX0, -1], [FX1, 1]]) { const a = k < 0 ? x - NET : x; rr(c, a - 6, GY0 - 8, NET + 12, GY1 - GY0 + 16, 12, '#fff'); rr(c, a, GY0, NET, GY1 - GY0, 6, k < 0 ? '#b52822' : '#1b55c0'); c.strokeStyle = '#ffffff66'; c.lineWidth = 2; c.beginPath(); for (let i = 12; i < NET; i += 15) { c.moveTo(a + i, GY0); c.lineTo(a + i, GY1); } for (let i = 14; i < GY1 - GY0; i += 16) { c.moveTo(a, GY0 + i); c.lineTo(a + NET, GY0 + i); } c.stroke(); }
      const path = () => { const k = 78 * Math.SQRT2; c.beginPath(); c.moveTo(FX0 + k, Y0); c.lineTo(FX1 - k, Y0); c.lineTo(FX1, Y0 + k); c.lineTo(FX1, Y1 - k); c.lineTo(FX1 - k, Y1); c.lineTo(FX0 + k, Y1); c.lineTo(FX0, Y1 - k); c.lineTo(FX0, Y0 + k); c.closePath(); }; c.save(); path(); c.clip(); for (let i = 0; i < 12; i++) { c.fillStyle = i % 2 ? '#43b45f' : '#4dc06a'; c.fillRect(FX0 + i * 115, Y0, 116, Y1 - Y0); } c.strokeStyle = '#ffffffd0'; c.lineWidth = 7; c.beginPath(); c.moveTo(800, Y0); c.lineTo(800, Y1); c.stroke(); c.beginPath(); c.arc(800, 470, 120, 0, TAU); c.stroke(); for (const [x, w] of [[FX0, 170], [FX1 - 170, 170]]) c.strokeRect(x, GY0 - 60, w, GY1 - GY0 + 120); c.restore(); path(); c.lineJoin = 'round'; c.lineWidth = 9; c.strokeStyle = '#fff'; c.stroke(); for (const [x, f] of [[FX0, '#f0443a'], [FX1, '#1f5cff']]) { c.strokeStyle = f; c.lineWidth = 9; c.beginPath(); c.moveTo(x, GY0); c.lineTo(x, GY1); c.stroke(); for (const y of [GY0, GY1]) { c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, 12, 0, TAU); c.fill(); } }
    },
    draw(c, s) {
      if (s.live) { c.save(); c.globalAlpha = .92; label(c, String(s.sc[0]), 690, 150, 96, '#fff', TEAM[0][0]); label(c, String(s.sc[1]), 910, 150, 96, '#fff', TEAM[1][0]); c.restore(); }
      const b = s.ball; for (const p of by(s, (a, b) => a.py - b.py)) { c.fillStyle = '#0003'; c.beginPath(); c.ellipse(p.px - 4, p.py + 34, 36, 13, 0, 0, TAU); c.fill(); c.fillStyle = TEAM[p.tm][0]; c.strokeStyle = '#fff'; c.lineWidth = 4; c.beginPath(); c.ellipse(p.px, p.py + 24, 40, 19, 0, 0, TAU); c.fill(); c.stroke(); if (p.kick) { c.strokeStyle = '#fff'; c.lineWidth = 6; c.beginPath(); c.arc(p.px, p.py, 50 + (.18 - p.kick) * 200, 0, TAU); c.stroke(); } buddy(c, p.px, p.py - 4, 34, p.ci, { lx: clamp((b.px - p.px) / 200, -1, 1), ly: clamp((b.py - p.py) / 200, -1, 1), happy: s.gap && s.last === p.tm }); name(c, p, 68); }
      c.fillStyle = '#0003'; c.beginPath(); c.ellipse(b.px - 4, b.py + 22, 24, 9, 0, 0, TAU); c.fill(); c.save(); c.translate(b.px, b.py); c.fillStyle = INK; c.beginPath(); c.arc(0, 0, BR + 3, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(0, 0, BR - 1, 0, TAU); c.fill(); c.clip(); c.rotate(b.r); c.fillStyle = INK; for (let i = 0; i < 6; i++) { const a = i / 5 * TAU, k = i < 5 ? 25 : 0; c.beginPath(); for (let j = 0; j < 5; j++) c.lineTo(Math.cos(a) * k + Math.cos(j / 5 * TAU + a) * 9, Math.sin(a) * k + Math.sin(j / 5 * TAU + a) * 9); c.fill(); } c.restore();
      if (s.live) { const l = Math.ceil(STIME - s.t); label(c, l > 0 ? l + ' s' : 'Next goal wins', W / 2, H - 18, 28, l < 11 ? SUN : '#fff'); }
    } };
  /* ---------- Zombie fort: everyone on one side, a shop between levels ---------- */
  const KX = 800, KY = 480, HX = 290, HY = 172, SHOP = 25;
  const GUNS = [['Pistol', 14, .3, 1, .03], ['Shotgun', 12, .5, 6, .34], ['Machine gun', 13, .1, 1, .09], ['Minigun', 15, .05, 1, .13], ['Laser cannon', 46, .12, 1, .02]], GUNC = [0, 120, 280, 650, 1300];
  const WALLS = [['Wood fence', 110], ['Stone wall', 240], ['Steel wall', 480], ['Fortress', 950]], WALLC = [0, 220, 520, 1100], KEEP = [420, 600, 850, 1300], ARMC = [90, 220, 480], TURC = [150, 200, 250, 300, 500, 950], ZAPC = [300, 650, 1200];
  const ZK = { walker: [34, 58, 9, 24, 12], runner: [20, 118, 6, 19, 14], brute: [170, 40, 26, 40, 45], boss: [1100, 34, 55, 74, 300] };
  const SEGS = []; for (const v of [-1, 1]) for (let i = 0; i < 4; i++) SEGS.push({ x: KX - HX + (i + .5) * HX / 2, y: KY + v * HY, w: HX / 2, h: 30 }); for (const u of [-1, 1]) for (let i = 0; i < 3; i++) SEGS.push({ x: KX + u * HX, y: KY - HY + (i + .5) * HY * 2 / 3, w: 30, h: HY * 2 / 3 });
  const segAt = (x, y) => { const dx = x - KX, dy = y - KY; return Math.abs(dx) / HX > Math.abs(dy) / HY ? 8 + (dx > 0 ? 3 : 0) + clamp(Math.floor((dy + HY) / (HY * 2) * 3), 0, 2) : (dy > 0 ? 4 : 0) + clamp(Math.floor((dx + HX) / (HX * 2) * 4), 0, 3); };
  const inFort = (x, y) => Math.abs(x - KX) < HX + 22 && Math.abs(y - KY) < HY + 22;
  const TUR = [[-1, -1], [1, 1], [1, -1], [-1, 1]].map(([u, v]) => [KX + u * (HX - 4), KY + v * (HY - 4)]);
  const int = v => Math.max(0, Math.floor(+v || 0));
  const fort = { name: 'Zombie fort', how: 'Hold the fort. Spend points on guns, walls and turrets.', btn: 'Fire', ctl: 'stick', bgc: '#24523f', hold: 1, aim: 1, acts: [['shop', 'Shop', 'B'], ['nade', 'Grenade', 'E'], ['mend', 'Mend wall', 'Q']], keys: 'WASD to move, mouse or space to fire, B for the shop',
    init(s) { Object.assign(s, { lv: 0, ph: 'wave', wl: 0, tn: 0, tl: 0, zl: 0, keep: KEEP[0], seg: SEGS.map(() => WALLS[0][1]), zs: [], bs: [], mines: [], coins: [], zaps: [], tc: [0, 0, 0, 0], ta: [0, 0, 0, 0], zc: 0, sn: 0, hurt: 0 }); s.ps.forEach((p, i) => { const a = i / s.ps.length * TAU + .4; Object.assign(p, { px: KX + Math.cos(a) * 175, py: KY + Math.sin(a) * 112, a, vx: 0, vy: 0, pts: 0, gun: 0, arm: 0, hp: 100, down: 0, cd: 0, kills: 0, post: a, w: rnd(0, 9), rdy: 0, bt: 0, hit: 0, nc: 0, mc: 0 }); }); fort.wave(s); },
    wave(s) {
      s.lv++; s.ph = 'wave'; s.nades ||= []; s.wt = 0; s.ps.forEach(p => { p.rdy = 0; }); const L = s.lv, n = s.ps.length / 4, q = [], N = Math.round((8 + L * 3.5) * n * (s.live ? 1 : .7));
      for (let i = 0; i < N; i++) { const r = Math.random(); q.push(L > 2 && r < Math.min(.22, .04 * L - .05) ? 'brute' : L > 1 && r > .72 - L * .01 ? 'runner' : 'walker'); } if (L % 5 === 0) for (let i = 0; i < Math.max(1, Math.round(n * L / 8)); i++) q.splice(Math.floor(q.length * .4), 0, 'boss');
      s.q = q; s.st = 1.4; s.side = rnd(0, TAU); s.hm = 1.1 * Math.pow(1.38, L - 1); s.dm = 1 + (L - 1) * .28; say(s, 180, .7, 'sawtooth', .07, 90);
    },
    spawn(s, k) { const [hp, sp, dmg, r, v] = ZK[k], a = Math.random() < .55 ? s.side + rnd(-.8, .8) : rnd(0, TAU), x = clamp(KX + Math.cos(a) * 1200, 0, W), y = clamp(KY + Math.sin(a) * 900, 70, H + 10), h = hp * s.hm; s.zs.push({ k, px: x, py: y, hp: h, mh: h, sp: sp * rnd(.88, 1.12) * Math.min(1.45, 1 + s.lv * .022), dmg: dmg * s.dm, r, v, cd: 0, in: 0, w: rnd(0, 9), hit: 0, f: 1 }); },
    // What can be bought. Used by the big screen and by the phones, so it only needs the shared numbers.
    // x = [walls, turrets, turret level, zapper, mines left, anything damaged, seconds left, level, shop time], m = [points, gun, armour]
    shop(x, m) {
      const [wl, tn, tl, zl, mn, dam, , lv] = x.map(int), [, gun, arm] = m.map(int), L = [];
      L.push(['gun', GUNS[gun + 1]?.[0] || GUNS[4][0], gun > 3 ? 'Best gun' : 'Your gun', GUNC[gun + 1] || 0]); L.push(['walls', WALLS[wl + 1]?.[0] || WALLS[3][0], wl > 2 ? 'Strongest walls' : 'Walls and keep', WALLC[wl + 1] || 0]);
      L.push(['turret', tn < 4 ? 'Auto turret' : 'Turret upgrade', tn < 4 ? tn + ' of 4 built' : tl > 1 ? 'Fully upgraded' : 'All four hit harder', TURC[tn + tl] || 0]); L.push(['zap', 'Zapper', zl > 2 ? 'Full power' : zl ? 'More lightning' : 'Lightning tower', ZAPC[zl] || 0]);
      L.push(['mines', 'Land mines', mn > 11 ? 'Field is full' : 'Six more outside', mn > 11 ? 0 : 90]); L.push(['armour', 'Armour', arm > 2 ? 'Best armour' : 'More health for you', ARMC[arm] || 0]); L.push(['fix', 'Repair', dam ? 'Mend walls and keep' : 'Nothing is broken', dam ? 50 + lv * 10 : 0]);
      return L.map(([k, n, d, c]) => ({ k, n, d, c }));
    },
    pub: s => { const b = s.ph === 'shop'; return [s.wl, s.tn, s.tl, s.zl, s.mines.length, fort.broken(s) ? 1 : 0, b ? Math.max(0, Math.ceil(s.wt)) : 0, s.lv, b ? 1 : 0]; },
    kick: o => { const g = GUNS[o?.[1]] || GUNS[0]; return [Math.max(.1, g[2]), g[2] > .2 ? 30 : 16]; },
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
        if (h && p.cd <= 0) { const g = GUNS[p.gun]; p.cd = g[2] * (p.hk ? .6 : 1); for (let i = 0; i < g[3]; i++) fort.shoot(s, p.px + Math.cos(p.a) * 34, p.py - 6 + Math.sin(p.a) * 34, p.a + rnd(-g[4], g[4]) + (p.bot ? rnd(-.09, .09) : 0), g[1] * (p.hk ? 8 : p.bot ? .5 : 1), { p, k: p.gun, th: p.gun > 3 ? 5 : 1, t: p.gun === 1 ? .34 : .62 }); if (s.sn <= 0) { s.sn = .07; p.gun > 3 ? say(s, 900, .1, 'sawtooth', .03, 300) : say(s, p.gun === 1 ? 170 : 330, .07, 'square', .035, 90); } }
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
    title(s) { const o = int(mem.get(LS, 'ca-fort')), b = !s.cheat && s.lv > o; if (b) mem.set(LS, 'ca-fort', String(s.lv)); return 'You reached level ' + s.lv + (b && o ? ', a new best' : o ? '. Best: ' + Math.max(o, 1) : ''); }, end: (p, s) => 'Level ' + s.lv,
    stat: (p, s) => p.down ? 'You are down! A teammate can pick you up' : 'Level ' + s.lv + ', ' + Math.floor(p.pts) + ' points, ' + GUNS[p.gun][0].toLowerCase(), hud: p => Math.floor(p.pts), ready: p => !p.down,
    bg(c) {
      rr(c, 0, 0, W, H, 0, '#2f6b50'); let q = 7; const R = () => (q = q * 16807 % 2147483647) / 2147483647, e = (x, y, a, b, f) => { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, a, b, 0, 0, TAU); c.fill(); }; for (let i = 0; i < 26; i++) e(R() * W, R() * H, 60 + R() * 120, 30 + R() * 50, i % 2 ? '#347558' : '#2a6049'); e(KX, KY + 6, HX + 130, HY + 120, '#3d7f5c'); e(KX, KY + 6, HX + 92, HY + 88, '#5c8a5c');
      rr(c, KX - HX, KY - HY, HX * 2, HY * 2, 10, '#b89a6b'); for (let i = 0; i < 34; i++) e(KX - HX + 24 + R() * (HX * 2 - 48), KY - HY + 20 + R() * (HY * 2 - 40), 7 + R() * 9, 4 + R() * 4, '#a5885a'); c.strokeStyle = '#275844'; c.lineWidth = 4; c.lineCap = 'round'; for (let i = 0; i < 90; i++) { const x = R() * W, y = 80 + R() * 800; if (Math.abs(x - KX) < HX + 60 && Math.abs(y - KY) < HY + 60) continue; c.beginPath(); c.moveTo(x - 7, y - 9); c.lineTo(x, y); c.lineTo(x + 5, y - 12); c.stroke(); }
      for (const [x, y] of [[170, 200], [260, 720], [1390, 190], [1330, 760], [130, 480], [1480, 500]]) { e(x, y + 34, 38, 10, '#0003'); rr(c, x - 27, y - 32, 54, 66, 24, INK); rr(c, x - 23, y - 28, 46, 60, 20, '#b4bcc4'); rr(c, x - 3, y - 16, 7, 28, 3, '#79838d'); rr(c, x - 11, y - 9, 23, 7, 3, '#79838d'); } for (const [x, y] of [[60, 130], [1545, 110], [50, 830], [1550, 840], [480, 850], [1120, 95], [520, 100], [1090, 860]]) { e(x, y + 40, 46, 13, '#0003'); rr(c, x - 8, y + 6, 16, 36, 5, '#5b3a22'); e(x, y - 10, 44, 40, '#1c4635'); e(x - 10, y - 22, 28, 24, '#27604a'); }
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
      c.fillStyle = INK; c.beginPath(); c.arc(0, 0, r + 3, 0, TAU); c.fill(); c.fillStyle = d; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); c.fillStyle = b; c.beginPath(); c.arc(-r * .06, -r * .1, r * .88, 0, TAU); c.fill(); for (const [x, q] of [[.02, .27], [.56, .2]]) { c.fillStyle = '#fff'; c.beginPath(); c.arc(r * x, -r * .22, r * q, 0, TAU); c.fill(); c.fillStyle = '#e23b2e'; c.beginPath(); c.arc(r * (x + .07), -r * .2, r * .1, 0, TAU); c.fill(); } rr(c, -r * .02, r * .24, r * .66, r * .24, r * .06, INK); rr(c, r * .1, r * .24, r * .13, r * .12, 1, '#fff'); rr(c, r * .38, r * .36, r * .13, r * .12, 1, '#fff'); if (z.k === 'boss') { c.fillStyle = SUN; c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.moveTo(-r * .5, -r * .8); c.lineTo(-r * .55, -r * 1.4); c.lineTo(-r * .2, -r * 1.1); c.lineTo(0, -r * 1.5); c.lineTo(r * .2, -r * 1.1); c.lineTo(r * .55, -r * 1.4); c.lineTo(r * .5, -r * .8); c.closePath(); c.fill(); c.stroke(); } c.restore();
      if (z.hp < z.mh && r > 30) { rr(c, z.px - r, y - r - (z.k === 'boss' ? 62 : 20), r * 2, 10, 5, INK); rr(c, z.px - r + 2, y - r - (z.k === 'boss' ? 60 : 18), Math.max(4, (r * 2 - 4) * z.hp / z.mh), 6, 3, '#f0443a'); }
    },
    keepArt(c, s) {
      const w = s.wl, [b, d, l] = [['#b07a3f', '#7d5226', '#d39a58'], ['#a3a9b1', '#6d747d', '#c9ced4'], ['#7f93aa', '#4d5f74', '#b3c4d6'], ['#e2cf9a', '#a38b50', '#fff0bd']][w], j = s.hurt ? Math.sin(s.t * 90) * 4 : 0, x = KX + j, top = KY - 62 - w * 9; c.fillStyle = '#0003'; c.beginPath(); c.ellipse(KX, KY + 50, 78, 20, 0, 0, TAU); c.fill();
      if (w > 1) for (const u of [-1, 1]) { rr(c, x + u * 56 - 21, top + 22, 42, KY + 52 - top - 22, 6, INK); rr(c, x + u * 56 - 17, top + 26, 34, KY + 48 - top - 26, 4, d); for (const k of [-1, 1]) rr(c, x + u * 56 + k * 11 - 6, top + 14, 12, 16, 2, l); }
      rr(c, x - 48, top, 96, KY + 54 - top, 9, INK); rr(c, x - 43, top + 5, 86, KY + 49 - top - 5, 6, b); rr(c, x + 16, top + 5, 27, KY + 49 - top - 5, 6, d); if (w) for (const k of [-1, 0, 1]) { rr(c, x + k * 32 - 13, top - 14, 26, 24, 4, INK); rr(c, x + k * 32 - 9, top - 10, 18, 18, 3, l); } else { c.fillStyle = INK; c.beginPath(); c.moveTo(x - 64, top + 14); c.lineTo(x, top - 48); c.lineTo(x + 64, top + 14); c.closePath(); c.fill(); c.fillStyle = '#d9503f'; c.beginPath(); c.moveTo(x - 50, top + 8); c.lineTo(x, top - 40); c.lineTo(x + 50, top + 8); c.closePath(); c.fill(); }
      rr(c, x - 19, KY + 4, 38, 50, 16, INK); rr(c, x - 14, KY + 9, 28, 45, 12, '#5b3a22'); rr(c, x - 9, top + 24, 18, 22, 8, INK); rr(c, x - 6, top + 27, 12, 16, 5, SUN); const f = top - (w ? 14 : 44); if (s.zl) { rr(c, x - 4, f - 34, 8, 38, 3, INK); c.fillStyle = INK; c.beginPath(); c.arc(x, f - 38, 13 + s.zl * 2, 0, TAU); c.fill(); c.fillStyle = s.zaps.length ? '#fff' : '#6fe0ff'; c.beginPath(); c.arc(x, f - 38, 9 + s.zl * 2, 0, TAU); c.fill(); } else { rr(c, x - 3, f - 34, 6, 38, 2, INK); c.fillStyle = '#f0443a'; c.beginPath(); c.moveTo(x + 3, f - 34); c.lineTo(x + 36, f - 25 + Math.sin(s.t * 4) * 3); c.lineTo(x + 3, f - 14); c.closePath(); c.fill(); }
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
