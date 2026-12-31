// Martel vs. the Pie Bandits: a shooting gallery adventure. Phones are pointed at the screen like a toy blaster.
// arena.js hands over its 3D toolbox. The rules below run without any 3D, so a computer without WebGL still gets a flat picture.
(globalThis.MV ||= {}).bang = 7;
const Bang = K => {
  const { W, H, TAU, rnd, clamp, COL, buddy, label, rr, font, calm, lerp, seeded, sound, load, ready3, render, bar, INK, SUN } = K, hyp = Math.hypot;
  const CY = 8, F = 965, GAP = 90, HD = 14, HEARTS = 5;
  // Where a point in the world lands on the picture. The camera only slides sideways, so this is all it takes.
  const proj = (s, X, Y, D) => { const k = F / D; return [W / 2 + (X - s.cx) * k, H / 2 - (Y - CY) * k, k]; };
  const STAGES = [{ name: 'Duck Gulch', boss: 'Sheriff Quack', splat: '#fff3d6' }, { name: 'Raccoon Market', boss: 'Big Boss Rocky', splat: '#ff9fc4' }, { name: 'Robot Moon', boss: 'Mega Bolt', splat: '#7fe0ff' }];
  const { GUNS } = Games.bang;
  // Hiding places at every stop: how the baddie shows up, then x, height and distance
  const SPOTS = [['win', -22, 12, 49.4], ['win', -11, 12, 49.4], ['win', 11, 12, 49.4], ['win', 22, 12, 49.4], ['door', -16.5, 0, 49.4], ['door', 16.5, 0, 49.4], ['roof', -20, 21, 51], ['roof', 13, 21, 51], ['cover', -19, 0, 35], ['cover', -7, 0, 31], ['cover', 6, 0, 33], ['cover', 18.5, 0, 36]];
  const hx = (s, i) => { const n = s.ps.length; return n < 2 ? -5.6 : (i - (n - 1) / 2) * Math.min(5.6, 15.6 / (n - 1)); }, hs = s => { const n = s.ps.length; return n < 2 ? .8 : n < 4 ? .68 : n < 6 ? .58 : .47; }, lift = s => (1 - hs(s)) * 3.1;
  const alive = s => s.ps.filter(p => p.hearts > 0), mult = p => 1 + Math.min(4, Math.floor(p.combo / 4));
  const pop = (s, x, y, t, col = '#fff', z = 34) => { s.pops.push({ x, y, t, col, z, l: 1 }); if (s.pops.length > 24) s.pops.shift(); };
  const ev = (s, o) => { if (s.live) { s.ev.push(o); if (s.ev.length > 80) s.ev.splice(0, 40); } };
  const mid = e => e.sp === 'cover' ? e.Y + 3.7 * e.z : e.Y + 2.7 * e.z * (e.sp === 'fly' ? 1 : e.u);

  const bang = {
    ...Games.bang,
    init(s) {
      Object.assign(s, { ev: [], snd: {}, pops: [], splats: [], foes: [], bolts: [], brs: [], one: 1, sg: 0, st: 0, cx: 0, ph: 'go', pt: 0, q: 0, sp: 0, boss: null, over: 0, won: 0, face: 1, order: [] });
      s.ps.forEach((p, i) => Object.assign(p, { i, px: W / 2 + (i - s.ps.length / 2) * 90, py: H * .42, gun: 0, am: GUNS[0].mag, hearts: HEARTS, inv: 0, cd: 0, rl: 0, dk: 0, combo: 0, best: 0, hits: 0, shots: 0, fl: 0, hm: 0, ouch: 0, dry: 0, bt: rnd(.4, 1), tg: null, w: rnd(0, 9), say: null }));
      bang.stop(s);
    },
    // During the countdown the crosshairs already follow the phones
    calib: K.calib,
    tune: s => s.ph === 'ko' || s.ph === 'clear' || s.ph === 'win' || s.ph === 'lose' ? null : s.boss ? 'boss' : ['west', 'market', 'moon'][s.sg],
    idle(s, seats) { for (const [p, q] of seats) if (q) { bang.spot(p, q.ax, q.ay); if (q.lk) p.lk = q.lk; } },
    spot(p, x, y) { p.px = (clamp(x || 0, -1, 1) + 1) / 2 * W; p.py = (clamp(y || 0, -1, 1) + 1) / 2 * H; }, // aim.js has done the smoothing
    // Set up one stop: how many baddies, and the barrels
    stop(s) {
      const n = s.ps.length, g = s.sg; s.foes = []; s.bolts = []; s.ph = 'go'; s.pt = 0; s.sp = 1; s.cx = s.st * GAP; s.brs = [[-13.4, 42], [12.6, 41]].map(([x, D]) => ({ X: s.cx + x, Y: 0, D, dead: 0 }));
      s.left = Math.round(10 + g * 3 + s.st * 2 + (n - 1) * 3.5); s.gold = s.st < 2 ? 1 + (n > 3 ? 1 : 0) : 0; s.pal = 1 + g; s.bag = [];
      if (n < 2 && s.t > 0) s.ps[0].hearts = Math.min(HEARTS, s.ps[0].hearts + 1); for (const p of s.ps) if (p.hearts <= 0) { p.hearts = 2; p.inv = 2; p.am = GUNS[p.gun].mag; }
      s.boss = s.st === 2 ? { hp: 34 + g * 14 + (n - 1) * 26, X: s.cx, D: 47, u: 0, t: 0, cd: 3, tell: 0, wk: 0, wt: 0, wn: 0, hit: 0 } : null; if (s.boss) { s.boss.mh = s.boss.hp; s.left = 999; sound(s, 'rr', 1, 'roar'); }
    },
    foe(s, k) {
      const bossOn = !!s.boss, busy = new Set(s.foes.map(e => e.id)), free = SPOTS.map((v, i) => i).filter(i => !busy.has(i) && (!bossOn || SPOTS[i][0] === 'cover' || Math.abs(SPOTS[i][1]) > 20)), g = s.sg, e = { k, u: 0, w: 0, st: 'in', t: 0, hp: k === 'tough' ? 3 + g : 1, z: k === 'tough' ? 1.22 : 1, id: -1, sd: rnd(0, 9), hit: 0 };
      if (k === 'fly' || k === 'run') { const d = Math.random() < .5 ? -1 : 1; Object.assign(e, { sp: k, d, X: s.cx - d * 40, Y: k === 'fly' ? rnd(11, 17) : 0, D: k === 'fly' ? rnd(36, 43) : 43.6, u: 1 }); }
      else { if (!free.length) return false; const i = free[Math.floor(Math.random() * free.length)], [sp, x, y, d] = SPOTS[i]; Object.assign(e, { id: i, sp, X: s.cx + x, Y: y, D: d }); }
      s.foes.push(e); return true;
    },
    throwAt(s, X, Y, D, who) {
      const a = alive(s); if (!a.length) return; const p = who && who.hearts > 0 ? who : a[Math.floor(Math.random() * a.length)]; s.bolts.push({ x0: X, y0: Y, d0: D, X, Y, D, p, t: 0, T: Math.max(1.05, 1.5 - s.sg * .13), a: rnd(0, 9) }); sound(s, 'th', .05, 'whoosh', 1, 1.6);
    },
    score(s, p, n, x, y) { p.combo++; p.best = Math.max(p.best, p.combo); p.hits++; const v = n * mult(p); p.score += v; pop(s, x, y, '+' + v, mult(p) > 1 ? SUN : '#fff', 30 + mult(p) * 4); },
    // Something got shot
    harm(s, e, d, p, x, y) {
      if (e.st === 'dead') return; e.hp -= d; e.hit = .16;
      if (e.k === 'pal') { e.st = 'dead'; e.t = 0; p.combo = 0; p.score = Math.max(0, p.score - 200); pop(s, x, y - 40, 'Oops, a friend! -200', '#ff9f9f', 40); sound(s, 'oop', .1, 'oink'); ev(s, { k: 'puff', e }); return; }
      if (e.hp > 0) { p.combo++; p.score += 20; sound(s, 'dk', .04, 'clang'); ev(s, { k: 'spark', e }); return; }
      e.st = 'dead'; e.t = 0; e.spin = rnd(-1, 1); bang.score(s, p, { bad: 100, tough: 250, gold: 300, fly: 150, run: 200 }[e.k] + Math.round((1 - e.w) * 5) * 10, x, y - 30); ev(s, { k: 'puff', e }); sound(s, 'ko', .04, ['quack', 'squeak', 'bolt'][s.sg], rnd(.9, 1.15) * (e.k === 'tough' ? .75 : 1)); sound(s, 'cm', .04, 'ding', 2 ** (Math.min(12, p.combo) / 12));
      if (e.k === 'gold') { if (p.hearts <= 2) { p.hearts = Math.min(HEARTS, p.hearts + 2); pop(s, x, y - 80, '+2 hearts', '#ff9fb5', 42); } else { p.gun = 1 + (p.gn = ((p.gn ?? Math.floor(rnd(0, 3))) + 1) % 3); p.am = GUNS[p.gun].mag; p.rl = 0; pop(s, x, y - 80, GUNS[p.gun].n + '!', SUN, 46); } sound(s, 'gd', .1, p.gun ? 'gold' : 'heart'); }
    },
    blast(s, x, y, r, p, skip) {
      for (const e of [...s.foes]) if (e !== skip && e.k !== 'pal' && e.st !== 'dead' && e.u > .3) { const [a, b] = proj(s, e.X, mid(e), e.D); if (hyp(a - x, b - y) < r) bang.harm(s, e, 4, p, a, b); }
      for (const q of s.brs) if (!q.dead) { const [a, b] = proj(s, q.X, 2, q.D); if (hyp(a - x, b - y) < r * .8) bang.barrel(s, q, p); } s.shake = Math.max(s.shake, .3);
    },
    barrel(s, q, p) { q.dead = 1; const [x, y] = proj(s, q.X, 2.4, q.D); ev(s, { k: 'boom', X: q.X, Y: 3, D: q.D }); sound(s, 'bm', .05, 'boom'); bang.score(s, p, 50, x, y); bang.blast(s, x, y, 250, p); },
    fire(s, p) {
      const G = GUNS[p.gun]; p.cd = G.cd * (p.hk ? .6 : 1); if (!p.hk) p.am--; p.fl = .09; p.shots++; const n = G.near, D = G.dmg * (p.hk ? 3 : 1), x = p.px, y = p.py; let hit = 0;
      sound(s, 'g' + p.i, .05, ['pop', 'scatter', 'buzz', 'boomer'][p.gun], rnd(.94, 1.06) * (1 + p.i * .05));
      const L = []; for (const e of s.foes) if (e.st !== 'dead' && e.u > .35) { const [a, b, k] = proj(s, e.X, mid(e), e.D), d = hyp(a - x, b - y); if (d < (e.sp === 'cover' ? 2.1 : 2.75) * e.z * k * (e.k === 'pal' ? .85 : 1.08) + (e.k === 'pal' ? 0 : n)) L.push([e.D + d * .02, () => bang.harm(s, e, D, p, a, b), e.k !== 'pal']); }
      for (const b of s.bolts) { const [a, c, k] = proj(s, b.X, b.Y, b.D); if (hyp(a - x, c - y) < 1.25 * k + n) L.push([b.D, () => { b.dead = 1; bang.score(s, p, 50, a, c); ev(s, { k: 'splat', X: b.X, Y: b.Y, D: b.D }); sound(s, 'sb', .04, 'crumb'); }, 1]); }
      for (const q of s.brs) if (!q.dead) { const [a, b, k] = proj(s, q.X, 2, q.D); if (hyp((a - x) * 1.15, (b - y) * .9) < 2.1 * k + n * .5) L.push([q.D, () => bang.barrel(s, q, p), 1]); }
      const B = s.boss; if (B && B.hp > 0 && B.u > .9) { const [a, b, k] = proj(s, B.X, 9, B.D), [wx, wy] = bang.weak(B), [c, d] = proj(s, B.X + wx, wy, B.D - 5); if (hyp(c - x, d - y) < 1.9 * k + n) L.push([B.D - 1, () => { B.wn++; bang.hurtBoss(s, D * 3, p, c, d); if (B.wn >= 4 + s.ps.length) { B.wt = 0; } }, 1]); else if (hyp((a - x) * 1.05, (b - y) * .92) < 8.6 * k) L.push([B.D, () => bang.hurtBoss(s, D, p, x, y), 1]); }
      L.sort((a, b) => a[0] - b[0]); for (const [, f, good] of L) { if (G.all && !good) continue; f(); hit = 1; if (!G.all) break; }
      if (G.blast) { bang.blast(s, x, y, G.blast, p); ev(s, { k: 'boom', X: s.cx + (x - W / 2) * 38 / F, Y: CY - (y - H / 2) * 38 / F, D: 38 }); sound(s, 'bm', .05, 'boom', 1, .8); hit = 1; }
      if (hit) p.hm = .16; else { if (!G.auto) p.combo = 0; ev(s, { k: 'dust', X: s.cx + (x - W / 2) * 46 / F, Y: CY - (y - H / 2) * 46 / F, D: 46 }); }
      if (p.am <= 0 && p.gun && !p.hk) { p.gun = 0; p.am = GUNS[0].mag; }
    },
    weak: B => [[-4.6, 12.6], [4.6, 12.6], [0, 5], [-5.4, 7], [5.4, 7]][B.wk],
    hurtBoss(s, d, p, x, y) { const B = s.boss; B.hp -= d; B.hit = .12; bang.score(s, p, d > 2 ? 40 : 10, x, y - 20); sound(s, 'bh', .05, 'clang', d > 2 ? 1.5 : .7);
      if (B.hp <= 0) { B.t = 0; s.foes.forEach(e => { if (e.k !== 'pal' && e.st !== 'dead') { e.st = 'dead'; e.t = 0; } }); s.bolts = []; p.score += 1000; pop(s, x, y - 90, 'Knockout! +1000', SUN, 60); s.ph = 'ko'; s.pt = 0; s.shake = .8; sound(s, 'kb', .1, 'ko'); } },
    act(s, p, k) { if (k === 'load') bang.reload(s, p, .7); },
    reload(s, p, t) { if (p.rl > 0 || p.hearts <= 0 || p.am >= GUNS[p.gun].mag) return; if (p.gun) return; p.rl = t; p.dry = 0; sound(s, 'rl' + p.i, .2, 'reload', 1, .7); },
    step(s, dt) {
      const P = s.ps, n = P.length, g = s.sg; s.pt += dt;
      for (const q of s.pops) { q.l -= dt * 1.1; q.y -= dt * 60; } s.pops = s.pops.filter(q => q.l > 0); for (const q of s.splats) q.l -= dt * .7; s.splats = s.splats.filter(q => q.l > 0);
      const talk = s.ph === 'clear' || s.ph === 'win' || s.ph === 'lose'; s.face = lerp(s.face, talk ? 1 : 0, Math.min(1, dt * 5));
      for (const p of P) {
        if (p.bot) bang.think(s, p, dt);
        else bang.spot(p, p.ax, p.ay);
        p.cd -= dt; p.fl -= dt; p.hm -= dt; p.inv -= dt; p.ouch = Math.max(0, p.ouch - dt); if (p.rl > 0 && (p.rl -= dt) <= 0) { p.am = GUNS[p.gun].mag; sound(s, 'rd' + p.i, .1, 'ready', 1, .7); }
        if (p.cal) { p.inv = Math.max(p.inv, .6); p.tap = p.h = 0; } const down = p.y > .5 && !p.bot; if (down) bang.reload(s, p, .45); p.dk = lerp(p.dk, down || p.rl > 0 ? 1 : 0, Math.min(1, dt * 13)); p.tq = p.tap ? .16 : Math.max(0, (p.tq || 0) - dt); if (p.hearts <= 0 || talk || s.ph === 'move') continue; // a tap just before the blaster is ready still counts
        if ((p.tq > 0 || p.h && GUNS[p.gun].auto || p.h && p.hk) && p.cd <= 0 && !down) { p.tq = 0; if (p.rl > 0) continue; if (p.am > 0 || p.hk) bang.fire(s, p); else { p.cd = .15; sound(s, 'mt' + p.i, .1, 'click'); pop(s, p.px, p.py - 50, 'Reload!', '#ff9f9f', 38); bang.reload(s, p, 1.05); } }
      }
      // baddies
      const conc = 2 + g + Math.ceil(n * .8), T = Math.max(1.35, 2.75 - g * .35 - (n - 1) * .07), busy = s.foes.filter(e => e.st !== 'dead' && e.k !== 'pal').length;
      if (s.ph === 'go') {
        s.sp -= dt; if (s.sp <= 0 && busy < (s.boss ? Math.min(2 + g, conc - 1) : conc) && s.left > 0 && (!s.boss || s.boss.u > .95)) {
          s.sp = rnd(.35, .95) * (s.boss ? 2.6 : 1) / (1 + n * .1); const r = Math.random(), k = s.boss ? (r < .12 ? 'gold' : 'bad') : s.gold > 0 && s.left < 9 && r < .4 ? 'gold' : s.pal > 0 && r < .16 ? 'pal' : r > .86 && (g || s.st) ? 'tough' : r > .72 ? 'fly' : r > .62 ? 'run' : 'bad';
          if (bang.foe(s, k)) { if (k === 'gold') s.gold--; if (k === 'pal') s.pal--; else s.left--; } }
        if (!s.boss && s.left <= 0 && !s.foes.some(e => e.st !== 'dead') && !s.bolts.length) { s.ph = 'move'; s.pt = 0; pop(s, W / 2, H * .4, 'All clear!', SUN, 80); sound(s, 'cl', .5, 'pick', 1, 1.4); }
      } else if (s.ph === 'move') { const a = s.st * GAP, t = clamp((s.pt - .7) / 2.2, 0, 1), e = t * t * (3 - 2 * t); s.cx = a + GAP * e; if (t >= 1) { s.st++; bang.stop(s); } }
      else if (s.ph === 'ko') { if (s.pt > 1.8) { s.ph = g < 2 ? 'clear' : 'win'; s.pt = 0; sound(s, 'wn', .5, g < 2 ? 'clear' : 'win'); } }
      else if (s.ph === 'clear') { if (s.pt > 3.4) { s.sg++; s.st = 0; for (const p of P) p.hearts = Math.min(HEARTS, Math.max(p.hearts, 0) + 1); bang.stop(s); } }
      else if (s.pt > 4.2) s.over = 1; if (s.ph === 'win') s.won = 1;
      if (s.ph === 'go' && !alive(s).length) { s.ph = 'lose'; s.pt = 0; s.bolts = []; sound(s, 'ls', .5, 'lose'); }
      for (const e of s.foes) {
        e.t += dt; e.hit -= dt; if (e.st === 'dead') { e.u = Math.max(0, e.u - dt * (e.t > .35 ? 4 : 0)); continue; }
        if (e.sp === 'run' || e.sp === 'fly') { e.X += e.d * (e.sp === 'run' ? 19 : 12) * dt; if (e.sp === 'fly') { e.Y += Math.cos(e.t * 2.4 + e.sd) * 4 * dt; e.w += dt / (T * 1.05); if (e.w >= 1 && !e.done) { e.done = 1; bang.throwAt(s, e.X, e.Y + 2, e.D); } } if (Math.abs(e.X - s.cx) > 42) e.gone = 1; continue; }
        if (e.st === 'in') { e.u = Math.min(1, e.u + dt * 4.2); if (e.u >= 1) { e.st = 'aim'; e.t = 0; } }
        else if (e.st === 'aim') { if (e.k === 'pal' || e.k === 'gold') { if (e.t > (e.k === 'pal' ? 2.6 : 2.1)) e.st = 'out'; } else { e.w += dt / (T * (e.k === 'tough' ? 1.15 : 1)); if (e.w >= 1) { e.w = 1; bang.throwAt(s, e.X, mid(e) + 1, e.D - 1); if (e.k === 'tough' && !e.two) { e.two = 1; e.w = .45; } else { e.st = 'late'; e.t = 0; } } } }
        else if (e.st === 'late') { if (e.t > .55) e.st = 'out'; } else if (e.st === 'out') { e.u -= dt * 4; if (e.u <= 0) e.gone = 1; }
      }
      s.foes = s.foes.filter(e => !e.gone && !(e.st === 'dead' && e.t > .75));
      const B = s.boss; if (B) { B.t += dt; B.hit -= dt; B.u = B.hp > 0 ? Math.min(1, B.u + dt * .7) : Math.max(0, B.u - dt * .55); if (B.hp > 0) { B.X = s.cx + Math.sin(B.t * (.5 + g * .12)) * 8 * B.u; B.wt -= dt; if (B.wt <= 0) { B.wt = 2.6; B.wn = 0; B.wk = (B.wk + 1 + Math.floor(Math.random() * 4)) % 5; }
        if (B.u > .95 && s.ph === 'go') { B.cd -= dt; if (B.cd < .9 && !B.tell) sound(s, 'al', .3, 'alarm'); B.tell = B.cd < .9 ? 1 - B.cd / .9 : 0; if (B.cd <= 0) { B.cd = 3.1 - g * .35 - B.hp / B.mh * -.4; const a = alive(s), m = Math.min(a.length + g, Math.max(2, a.length)); for (let i = 0; i < m; i++) bang.throwAt(s, B.X + (i % 2 ? 6 : -6), 10 + i, B.D - 4, a[i % a.length]); } } } }
      for (const b of s.bolts) {
        b.t += dt / b.T; const t = b.t, x1 = s.cx + hx(s, b.p.i), y1 = 4.6 * hs(s) + lift(s) + .3; b.X = lerp(b.x0, x1, t); b.D = lerp(b.d0, HD, t); b.Y = lerp(b.y0, y1, t) + Math.sin(t * Math.PI) * 3.4;
        if (t >= 1) { b.dead = 1; const p = b.p, [x, y] = proj(s, b.X, b.Y, HD); if (p.hearts <= 0) continue; if (p.dk > .5) { p.score += 30; pop(s, x, y - 60, 'Ducked it! +30', '#b9f0a0', 34); sound(s, 'wh', .1, 'whew'); } else if (p.inv <= 0 && !p.hk) { p.hearts--; p.inv = 1.5; p.combo = 0; p.ouch = .5; for (let i = 0; i < 5; i++) s.splats.push({ x: x + rnd(-110, 110), y: y + rnd(-110, 60), r: rnd(28, 74), l: rnd(1, 1.5), c: STAGES[g].splat }); s.shake = .25; sound(s, 'ou', .05, 'ouch'); if (p.hearts <= 0) sound(s, 'dz', .3, 'dizzy'); ev(s, { k: 'splat', X: b.X, Y: b.Y, D: HD + 1 }); if (p.hearts <= 0) pop(s, x, y - 90, p.nm + ' is dizzy!', '#ff9f9f', 44); } }
      }
      s.bolts = s.bolts.filter(b => !b.dead);
    },
    // Used when a phone drops out, and by the tests
    think(s, p, dt) {
      const L = s.foes.filter(e => e.k !== 'pal' && e.st !== 'dead' && e.u > .5), B = s.boss; let t = null; const mine = s.bolts.find(b => b.p === p && b.t > .25); if (mine) t = proj(s, mine.X, mine.Y, mine.D); else if (L.length) { if (!L.includes(p.tg)) p.tg = L[Math.floor(Math.random() * L.length)]; t = proj(s, p.tg.X, mid(p.tg), p.tg.D); } else if (B && B.hp > 0 && B.u > .9) { const [x, y] = bang.weak(B); t = proj(s, B.X + x, y, B.D - 5); }
      p.tap = 0; if (t) { const k = 1 - Math.exp(-dt * 7); p.px += (t[0] - p.px) * k; p.py += (t[1] - p.py) * k; } p.bt -= dt; if (t && p.bt <= 0 && hyp(t[0] - p.px, t[1] - p.py) < 60) { p.bt = rnd(.25, .6); p.tap = 1; } if (p.am <= 0) bang.reload(s, p, .8);
    },
    rank: s => [...s.ps].sort((a, b) => b.score - a.score), done: s => s.over, res: p => p.score + ' points', hud: p => p.score, ready: p => p.hearts > 0, title: s => s.won ? 'Martel saves the day!' : 'The Pie Bandits got away', champs: s => s.won ? s.ps : [], place: (p, s) => bang.rank(s).indexOf(p) + (s.won ? 1 : 2), end: (p, s) => s.won ? bang.rank(s)[0] === p ? 'Top shot!' : 'You did it!' : 'So close!',
    stat: p => p.hearts <= 0 ? 'Dizzy! Back at the next stop' : p.score + ' points', own: p => [p.hk ? GUNS[p.gun].mag : p.am, GUNS[p.gun].mag, p.gun, p.hearts, p.rl > 0 ? 1 : 0, Math.ceil(p.ouch * 2)],
    wait: () => { load(); return !ready3(); }, bg: c => rr(c, 0, 0, W, H, 0, INK),

    /* ---------- the picture ---------- */
    draw(c, s) {
      const V = s.live && render(c, s, bang.build), S = STAGES[s.sg]; if (!V) bang.flat(c, s);
      const ring = (x, y, r, col, w) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); };
      for (const e of s.foes) if (e.st !== 'dead' && e.u > .5) { const [x, y, k] = proj(s, e.X, mid(e), e.D); if (e.k === 'pal') { rr(c, x - 52, y - 4.4 * k - 20, 104, 36, 18, '#fff'); c.fillStyle = '#d9436b'; c.font = font(24); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('Friend', x, y - 4.4 * k - 1); } else if (e.w > .35 && !e.done && e.st !== 'late' && e.k !== 'gold' && e.k !== 'run') { const t = (e.w - .35) / .65, R = lerp(4.6, 2.7, t) * k * e.z; ring(x, y, R, INK, 11); ring(x, y, R, t > .6 ? '#ff5a4d' : SUN, 6); if (t > .6) label(c, '!', x, y - R - 22, 46, '#ff8f86'); } }
      const B = s.boss; if (B && B.hp > 0 && B.u > .9) { const [wx, wy] = bang.weak(B), [x, y, k] = proj(s, B.X + wx, wy, B.D - 5), R = 1.8 * k + (calm ? 0 : Math.sin(s.t * 9) * 5); ring(x, y, R, INK, 13); ring(x, y, R, '#ff5a4d', 8); ring(x, y, R * .5, '#fff', 6); bar(c, W / 2 - 320, 78, 640, 30, B.hp / B.mh, '#ff5a4d'); label(c, S.boss, W / 2, 128, 36); if (B.tell > 0) label(c, 'Look out!', W / 2, 180, 40 + B.tell * 10, '#ff8f86'); }
      for (const b of s.bolts) { const [x, y, k] = proj(s, b.X, b.Y, b.D), col = COL[b.p.ci][0]; ring(x, y, 1.5 * k + 10, INK, 12); ring(x, y, 1.5 * k + 10, s.ps.length > 1 ? col : '#ff5a4d', 7); }
      for (const q of s.splats) { c.globalAlpha = clamp(q.l * 1.4, 0, .95); c.fillStyle = q.c; c.beginPath(); c.arc(q.x, q.y, q.r, 0, TAU); c.fill(); for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(q.x + Math.cos(i * 1.05 + q.r) * q.r * 1.15, q.y + Math.sin(i * 1.05 + q.r) * q.r * 1.05, q.r * .32, 0, TAU); c.fill(); } } c.globalAlpha = 1;
      const quiet = s.t === 0 && s.cnt > 1.7 || s.ph === 'clear' || s.ph === 'win' || s.ph === 'lose', many = s.ps.length > 1, k = hs(s);
      for (const p of s.ps) {
        const x = proj(s, s.cx + hx(s, p.i), 0, HD)[0], col = COL[p.ci][0]; if (!quiet) { const hw = many && s.ps.length > 5 ? 26 : 34; for (let i = 0; i < HEARTS; i++) bang.heart(c, x + (i - (HEARTS - 1) / 2) * hw, H - 34, hw * .42, i < p.hearts ? '#ff5f7a' : '#ffffff40'); if (p.hearts <= 0) label(c, 'Dizzy!', x, H - 90, 36, '#ff9f9f'); }
        if (quiet || s.ph !== 'go' && s.ph !== 'ko' || p.hearts <= 0) continue;
        if (p.fl > 0 && V) { const m = p.muz || [x, H - 260]; c.strokeStyle = '#fff6c0'; c.lineWidth = 7 * k; c.lineCap = 'round'; c.beginPath(); const t = 1 - p.fl / .09; c.moveTo(lerp(m[0], p.px, t * .7), lerp(m[1], p.py, t * .7)); c.lineTo(lerp(m[0], p.px, Math.min(1, t * .7 + .3)), lerp(m[1], p.py, Math.min(1, t * .7 + .3))); c.stroke(); }
        const G = GUNS[p.gun], r = (G.all ? 46 : 27) + (p.fl > 0 ? 9 : 0); c.globalAlpha = p.dk > .5 ? .35 : 1; ring(p.px, p.py, r, INK, 12); ring(p.px, p.py, r, p.hm > 0 ? '#fff' : col, 7); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { for (const [w, q] of [[11, INK], [5, '#fff']]) { c.strokeStyle = q; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(p.px + a * (r - 8), p.py + b * (r - 8)); c.lineTo(p.px + a * (r + 12), p.py + b * (r + 12)); c.stroke(); } } c.fillStyle = '#fff'; c.beginPath(); c.arc(p.px, p.py, 4.5, 0, TAU); c.fill(); c.globalAlpha = 1;
        const y = p.py + r + 34; if (G.mag < 10) for (let i = 0; i < G.mag; i++) { rr(c, p.px + (i - G.mag / 2) * 13 + 1, y - 9, 11, 22, 5, INK); rr(c, p.px + (i - G.mag / 2) * 13 + 3.5, y - 6.5, 6, 17, 3, i < p.am || p.hk ? SUN : '#ffffff40'); } else bar(c, p.px - 50, y - 8, 100, 20, p.hk ? 1 : p.am / G.mag, SUN);
        if (many) label(c, p.nm, p.px, p.py - r - 28, 24, '#fff'); if (mult(p) > 1) label(c, 'x' + mult(p), p.px + r + 38, p.py - 22, 32, SUN); if (p.rl > 0) label(c, 'Reloading', p.px, y + 34, 26); else if (p.am <= 0 && !p.hk) label(c, 'Empty!', p.px, y + 34, 30, '#ff8f86');
      }
      for (const q of s.pops) { c.globalAlpha = clamp(q.l * 2.4, 0, 1); label(c, q.t, clamp(q.x, 150, W - 150), clamp(q.y, 90, H - 60), q.z, q.col); } c.globalAlpha = 1;
      if (s.ph === 'go' && s.t > 0 && s.pt < 2.4) { if (!s.st) { label(c, 'Stage ' + (s.sg + 1), W / 2, 250, 46); label(c, S.name, W / 2, 330, 96, SUN); } else if (s.st === 2) { label(c, 'Boss fight', W / 2, 250, 46); label(c, S.boss, W / 2, 330, 96, '#ff8f86'); } }
      if (s.ph === 'clear') { label(c, 'Stage ' + (s.sg + 1) + ' cleared!', W / 2, 200, 92, SUN); label(c, 'Next: ' + STAGES[s.sg + 1].name, W / 2, 285, 44); } if (s.ph === 'win') label(c, 'Martel saves the day!', W / 2, 210, 96, SUN); if (s.ph === 'lose') label(c, 'The Pie Bandits got away…', W / 2, 210, 80);
      if (s.ph === 'clear' && s.pt > 3 || s.ph === 'go' && !s.st && s.sg && s.pt < .5) { c.globalAlpha = clamp(s.ph === 'clear' ? (s.pt - 3) / .35 : 1 - s.pt / .5, 0, 1); rr(c, -60, -60, W + 120, H + 120, 0, INK); c.globalAlpha = 1; }
    },
    heart(c, x, y, r, col) { const f = (q, cl) => { c.fillStyle = cl; c.beginPath(); c.moveTo(x, y + q * 1.05); c.bezierCurveTo(x - q * 1.9, y - q * .3, x - q * .9, y - q * 1.5, x, y - q * .5); c.bezierCurveTo(x + q * .9, y - q * 1.5, x + q * 1.9, y - q * .3, x, y + q * 1.05); c.fill(); }; f(r * 1.38, INK); f(r, col); },
    flat(c, s) {
      const [sky, land, wall] = [['#9ad4f5', '#f3cf96', '#d99a63'], ['#3d3a78', '#8a78b8', '#c9738f'], ['#2b2a55', '#b9b6d6', '#7f8fd0']][s.sg]; rr(c, 0, 0, W, H, 0, sky); const y0 = proj(s, 0, 0, 60)[1]; rr(c, 0, y0, W, H - y0, 0, land);
      for (let st = 0; st < 3; st++) for (const x of [-16.5, 16.5]) { const [a, b, k] = proj(s, st * GAP + x, 20, 52); rr(c, a - 9.5 * k, b, 19 * k, 20 * k, 14, wall); }
      for (const e of [...s.foes].sort((a, b) => b.D - a.D)) { const [x, y, k] = proj(s, e.X, mid(e), e.D); if (e.u > .1) { if (e.k === 'pal') rr(c, x - 40, y - 40, 80, 80, 40, '#ffb3c7'); buddy(c, x, y, 2.1 * k * e.u * e.z, e.k === 'pal' ? 3 : [6, 2, 1][s.sg], { blink: e.st === 'dead' }); } }
      if (s.boss && s.boss.u > 0) { const [x, y, k] = proj(s, s.boss.X, 9, s.boss.D); buddy(c, x, y, 7 * k * s.boss.u, 4, { blink: s.boss.hp <= 0 }); }
      for (const q of s.brs) if (!q.dead) { const [x, y, k] = proj(s, q.X, 2, q.D); rr(c, x - 1.6 * k, y - 2 * k, 3.2 * k, 4 * k, 10, '#e2483d'); }
      for (const [t, x, , d] of SPOTS) if (t === 'cover') { const [a, b, k] = proj(s, s.st * GAP + x, 4, d - 2); rr(c, a - 3.4 * k, b, 6.8 * k, 4 * k, 10, INK); rr(c, a - 3.2 * k, b + 4, 6.4 * k, 3.8 * k, 8, '#b57a45'); }
      for (const b of s.bolts) { const [x, y, k] = proj(s, b.X, b.Y, b.D); c.fillStyle = STAGES[s.sg].splat; c.beginPath(); c.arc(x, y, k, 0, TAU); c.fill(); }
      for (const p of s.ps) buddy(c, proj(s, s.cx + hx(s, p.i), 0, HD)[0], H - 130 + p.dk * 110, 70 * hs(s), p.ci, { blink: p.hearts <= 0 });
    },
    build: s => BangScene(K.kit(), s, { SPOTS, GAP, HD, CY, F, STAGES, hx, hs, lift, mid, proj, weak: bang.weak })
  };
  return bang;
};

// The 3D side: Martel, the baddies and the three stages, all built from soft toy shapes.
const BangScene = (kit, s, { SPOTS, GAP, HD, CY, F, STAGES, hx, hs, lift, mid, weak }) => {
  const { T, puffy, ball, tube, cone, toy, inked, join, smile, soft, heart, cloudy, many, drift, drawn, dot, lie, cover, sky, puffs, pool, paintMat, PALM, COL, TAU, INK, SUN, LINE, BLUSH, lerp, seeded, rnd, clamp, calm } = kit;
  const Sc = new T.Scene(), box = (...a) => puffy(...a), BACK = Math.PI / 2, FRONT = -Math.PI / 2, GUNMETAL = '#6d7690';
  const add = (P, m) => { P.add(m); return m; }, at = (m, x, y, z, ry = 0, k = 1) => { m.position.set(x, y, z); m.rotation.y = ry; m.scale.setScalar(k); return m; };
  const plain = (parts, o) => new T.Mesh(join(parts), toy({ shininess: 14, ...o }));

  /* ---------- Martel ---------- */
  const { SKIN, HAIR } = ToyHead;
  function gun(k) { // toy blasters, pointing along +x
    const O = '#ff9a3d', Y = '#ffd24a', B = '#5ab4ff', G = '#7fd487', tip = x => [[tube(.3, .3, .34, 12), '#ff6a4d', [x, .12, 0], [0, 0, 1.57]]];
    return inked([
      [[box(1.7, .72, .52, .45), Y, [.7, .12, 0]], [box(.5, .95, .46, .5), GUNMETAL, [.1, -.5, 0], [0, 0, .25]], [tube(.2, .2, .9, 10), O, [1.75, .16, 0], [0, 0, 1.57]], ...tip(2.2), [ball(.14, 8, 6), '#ffffff', [.75, .16, .28]], [ball(.14, 8, 6), '#ffffff', [.75, .16, -.28]], [box(.3, .2, .16), O, [.2, .55, 0]]],
      [[box(1.9, .8, .7, .45), O, [.7, .1, 0]], [box(.5, .95, .5, .5), GUNMETAL, [.1, -.5, 0], [0, 0, .25]], ...[1, -1].flatMap(z => [[tube(.24, .24, 1.7, 10), GUNMETAL, [2.1, .18, z * .25], [0, 0, 1.57]], [tube(.34, .3, .4, 10), '#ff6a4d', [2.95, .18, z * .25], [0, 0, 1.57]]]), [box(.8, .4, .8, .5), Y, [1.6, -.2, 0]]],
      [[box(2, .85, .7, .45), B, [.7, .1, 0]], [box(.5, .95, .5, .5), GUNMETAL, [.1, -.5, 0], [0, 0, .25]], [ball(.62, 12, 9), Y, [.9, -.55, 0]], ...[0, 1, 2, 3].map(i => [tube(.12, .12, 1.3, 7), GUNMETAL, [2.2, .14 + Math.sin(i * 1.571) * .2, Math.cos(i * 1.571) * .2], [0, 0, 1.57]]), [tube(.4, .4, .3, 12), '#ff6a4d', [2.75, .14, 0], [0, 0, 1.57]]],
      [[tube(.55, .55, 2.3, 14), G, [1.1, .25, 0], [0, 0, 1.57]], [tube(.7, .6, .5, 14), '#ff6a4d', [2.4, .25, 0], [0, 0, 1.57]], [box(.5, .95, .5, .5), GUNMETAL, [.3, -.5, 0], [0, 0, .25]], [box(.6, .5, .2, .5), Y, [.9, .9, 0]], ...smile(1.1, .3, .25, .1)]][k], .06);
  }
  function hero(p) {
    const [sk, hr, hc, ey, bd] = p.lk || [1, 0, 0, 1, 0], S = SKIN[sk] || SKIN[1], hair = HAIR[hc] || HAIR[0], cap = COL[p.ci][0], tee = s.ps.length > 1 ? soft(COL[p.ci][0], .06) : '#6f7f9c', shade = (c, k) => '#' + new T.Color(c).multiplyScalar(k).getHexString(), dk = shade(tee, .8), dark = shade(S, .84), r = 1.72, G = new T.Group(), sgn = [1, -1], WHITE = '#ffffff', LENS = '#3a3440';
    const { hd, face } = ToyHead(kit, { lk: p.lk, cap, i: p.i });
    const M = [[0, .62, 0, 1.25], [0, -.62, 0, 1.25], [.12, .3, .55, .82], [.12, -.3, -.55, .82]].map(([y, z, t, l]) => [box(.16, l, .26, .5), WHITE, [-1.42, 2.75 + y, z], [t, 0, 0]]);
    const body = inked([[box(2.5, 3, 3, .6), tee, [0, 2.45, 0]], [tube(.62, .7, .7, 14), S, [.05, 3.85, 0]], [new T.TorusGeometry(.72, .13, 8, 22), dk, [.1, 3.86, 0], [1.57, 0, 0]], [box(2.45, 1.5, 2.9, .5), '#4b3440', [0, .72, 0]], ...sgn.flatMap(q => [[box(1.3, 1, 1.36, .5), '#4b3440', [.02, .35, q * .76]], [tube(.42, .4, 1, 12), S, [.02, -.1, q * .76]], [tube(.45, .45, .45, 12), WHITE, [.02, -.38, q * .76]], [box(1.9, .7, 1.2, .6), WHITE, [.25, -.62, q * .78]], [box(1.95, .2, 1.26, .6), '#c9cedb', [.25, -.9, q * .78]], [box(.5, .16, .9, .6), '#c9cedb', [.55, -.28, q * .78]]]), ...M], .075);
    const limb = [[box(1.15, 1.02, 1.02, .6), tee, [.25, 0, 0]], [new T.TorusGeometry(.44, .09, 7, 16), dk, [.8, 0, 0], [0, 1.57, 0]], [tube(.34, .38, 1.1, 12), S, [1.15, 0, 0], [0, 0, 1.57]]];
    const arm = new T.Group(), guns = [0, 1, 2, 3].map(k => { const g = gun(k); g.position.set(2.2, .1, 0); arm.add(g); return g; }); arm.add(inked([...limb, [ball(.46, 10, 8), S, [1.85, 0, 0]]], .07)); arm.position.set(.3, 3.05, 1.45);
    const left = inked([...limb, [tube(.42, .42, .26, 14), '#d5dbe6', [1.5, 0, 0], [0, 0, 1.57]], [ball(.22, 10, 8), '#2b2f3a', [1.5, .3, -.24], [.7, 0, 0], [1, .5, 1]], [ball(.5, 12, 10), S, [1.98, 0, 0], [0, 0, 0], [1, 1, .86]], ...[-.24, -.02, .2].map(y => [box(.5, .2, .36, .8), dark, [2.16, y - .1, .3]]), [puffy(.3, .85, .32, .85), S, [1.92, .62, .02], [0, 0, .12]]], .07); left.position.set(.25, 3.05, -1.45);
    hd.position.set(.1, 5.45, 0); G.add(body, hd, arm, left); Sc.add(G); const stars = new T.Group(); for (let i = 0; i < 4; i++) stars.add(at(plain([[ball(.3, 8, 6), SUN]]), Math.cos(i * 1.571) * 1.9, 0, Math.sin(i * 1.571) * 1.9)); stars.position.y = 7.9; G.add(stars);
    const sh = new T.Mesh(new T.CircleGeometry(2.1, 28), new T.MeshBasicMaterial({ color: '#2b2348', transparent: true, opacity: .25, depthWrite: false })); sh.rotation.x = -Math.PI / 2; Sc.add(sh);
    return { p, G, hd, arm, left, guns, stars, sh, face };
  }

  /* ---------- baddies: bandit ducks, sneaky raccoons and wind-up robots ---------- */
  function foe(g, o = {}) {
    const gold = o.gold, P = gold ? ['#ffd24a', '#fff0b0', '#eab53a'] : g === 0 ? ['#ffe066', '#fff6cf', '#f0b93a'] : g === 1 ? ['#a9b0c6', '#f1f2f8', '#6f7690'] : ['#8fd0e8', '#e9f7ff', '#5a8fc0'], [a, w, d] = P, A = [], two = f => [1, -1].forEach(q => A.push(...f(q)));
    const eyes = (x, y, z, k = 1) => two(q => [[ball(.36 * k, 12, 10), '#ffffff', [x, y, q * z], [0, 0, 0], [.6, 1.1, 1]], [ball(.23 * k, 10, 8), '#33202c', [x + .16 * k, y - .02, q * z * .92], [0, 0, 0], [.6, 1.15, 1]], [ball(.08 * k, 6, 5), '#ffffff', [x + .3 * k, y + .1 * k, q * z * .82]], [puffy(.14, .15, .62 * k, .7, 8, 6), LINE, [x + .16, y + .42 * k, q * z], [q * -.42, 0, 0]]]), hat = o.tough;
    if (g === 0) {
      A.push([ball(1.45, 18, 14), a, [0, 1.45, 0], [0, 0, 0], [1, .95, 1]], [ball(1.15, 14, 10), w, [.5, 1.3, 0]], [ball(1.4, 20, 16), a, [.1, 3.55, 0]], [puffy(1.3, .38, 1.35, .6), '#ff9a3d', [1.6, 3.3, 0]], [puffy(1, .28, 1, .6), '#f07f28', [1.45, 3.02, 0]], [puffy(1.1, .9, 2.9, .6), gold ? '#c98f1e' : '#3d3350', [.95, 3.85, 0]], [cone(.6, 1, 8), a, [-1.5, 2, 0], [0, 0, 1]], [new T.TorusGeometry(1.02, .26, 8, 18), '#ff6a5a', [.1, 2.4, 0], [1.57, 0, 0]], [cone(.55, .9, 4), '#ff6a5a', [1.1, 2, 0], [Math.PI, .78, 0], [.5, 1, 1.2]]); eyes(1.32, 3.9, .55);
      two(q => [[puffy(1.4, 1.1, .5, .7), d, [-.1, 1.7, q * 1.45], [q * -.25, 0, .3]], [puffy(1, .3, .8, .6), '#ff9a3d', [.3, .12, q * .65]]]);
      if (!hat) A.push([tube(1.95, 1.95, .2, 22), '#a5673a', [-.05, 4.6, 0], [0, 0, .1]], [puffy(1.9, 1.3, 1.8, .55), '#b87746', [-.1, 5.15, 0]], [tube(1.02, 1.02, .3, 18), '#ff6a5a', [-.08, 4.78, 0]], ...star(.36, [.95, 5.1, 0]));
    } else if (g === 1) {
      A.push([ball(1.5, 18, 14), a, [0, 1.45, 0], [0, 0, 0], [.95, 1, 1]], [ball(1.15, 14, 10), w, [.52, 1.35, 0]], [ball(1.5, 20, 16), a, [.05, 3.6, 0], [0, 0, 0], [.95, .88, 1.12]], [ball(.7, 12, 9), w, [1.15, 3.2, 0], [0, 0, 0], [.9, .75, 1.1]], [ball(.22, 8, 6), LINE, [1.78, 3.42, 0]], [new T.TorusGeometry(.28, .07, 6, 10, Math.PI), LINE, [1.66, 3.12, 0], [Math.PI, 1.57, 0]], [new T.TorusGeometry(1.42, .2, 8, 24), '#ff6a5a', [.05, 4.35, 0], [1.57, .1, 0], [.95, 1.1, 1]], [puffy(.8, .3, .4, .7), '#ff6a5a', [-1.6, 4.2, .3], [.3, 0, .6]], [puffy(.8, .3, .4, .7), '#e04848', [-1.6, 4.1, -.2], [-.3, 0, .8]]);
      two(q => [[ball(.62, 12, 9), gold ? '#c98f1e' : '#4a4660', [1, 3.78, q * .62], [q * .4, 0, 0], [.55, .8, 1.2]], [ball(.5, 10, 8), d, [-.05, 4.7, q * 1.1], [0, 0, 0], [.6, 1, 1]], [ball(.28, 8, 6), '#ffc4d2', [.2, 4.7, q * 1.1], [0, 0, 0], [.6, 1, 1]], [puffy(.8, 1.3, .7, .7), d, [.4, 1.9, q * 1.4], [q * -.5, 0, -.5]], [puffy(1, .5, .85, .6), d, [.3, .2, q * .7]]]); eyes(1.36, 3.82, .6, .9);
      for (let i = 0; i < 5; i++) A.push([ball(.55 - i * .03, 10, 8), i % 2 ? '#4a4660' : a, [-1.4 - i * .28, .9 + i * .62, -.4 - i * .1]]);
    } else {
      A.push([puffy(2.3, 2.3, 2.6, .4), a, [0, 1.65, 0]], [puffy(.3, 1.1, 1.6, .5), w, [1.12, 1.7, 0]], ...[-.45, 0, .45].map((z, i) => [ball(.17, 8, 6), ['#ff6a5a', SUN, '#7fd487'][i], [1.3, 1.85, z]]), [tube(.45, .5, .6, 12), d, [0, 3, 0]], [puffy(2.3, 1.9, 2.8, .4), a, [.05, 4, 0]], [puffy(.4, 1.25, 2.2, .45), '#33304d', [1.15, 4, 0]], [tube(.08, .08, .9, 6), d, [0, 5.3, 0]], [ball(.26, 10, 8), '#ff6a5a', [0, 5.8, 0]], [puffy(.4, .7, 1.1, .5), SUN, [-1.5, 1.7, 0]], [tube(.1, .1, .6, 6), d, [-1.3, 1.7, 0], [0, 0, 1.57]]);
      two(q => [[puffy(.16, .5, .5, .6), gold ? '#fff0b0' : '#7dfcff', [1.36, 4.08, q * .52]], [puffy(.16, .14, .62, .6), '#ff6a5a', [1.38, 4.5, q * .52], [q * -.4, 0, 0]], [tube(.34, .34, .3, 10), d, [0, 4, q * 1.5], [1.57, 0, 0]], [puffy(1.2, .55, .55, .7), d, [.4, 2, q * 1.6], [0, q * -.3, .5]], [ball(.42, 10, 8), SUN, [1, 2.45, q * 1.7]], [puffy(1.5, .8, .9, .5), '#4a5478', [.1, .4, q * .8]]]); A.push([puffy(.14, .12, .9, .6), '#7dfcff', [1.38, 3.6, 0]]);
    }
    if (hat) A.push([new T.SphereGeometry(1.75, 20, 10, 0, TAU, 0, 1.5), '#c4cadb', [.02, g === 2 ? 4.2 : 3.95, 0], [0, 0, .06], [1, 1, 1.06]], [new T.TorusGeometry(1.75, .16, 7, 24), '#8f97b0', [.02, g === 2 ? 4.3 : 4.05, 0], [1.57, .06, 0], [1, 1.06, 1]], ...star(.5, [1.5, g === 2 ? 5.2 : 4.95, 0]), [puffy(.4, 1.9, 2.4, .5), '#c4cadb', [1.45, 1.5, 0]], ...star(.55, [1.72, 1.55, 0]));
    else A.push(...pie(g, [1.5, 2.1, 1.75], .62));
    if (o.fly) { const c = ['#ff9fb5', '#ffd76b', '#cbb3f5'][g]; A.push([ball(2.4, 20, 16), c, [0, 9.4, 0], [0, 0, 0], [1, 1.12, 1]], [cone(.4, .6, 8), c, [0, 6.55, 0]], ...smile(2.4, 2.3, 9.4, 1.2), [tube(.06, .06, 1.8, 5), LINE, [0, 5.8, 0]]); }
    return inked(A, .1, gold ? { emissive: '#4a3208' } : {});
  }
  function star(r, [x, y, z]) { return [0, 1, 2, 3, 4].map(i => { const a = i * 1.2566; return [cone(r * .42, r * 1.15, 4), SUN, [x, y + Math.cos(a) * r * .5, z + Math.sin(a) * r * .5], [a, 0, 0], [.6, 1, 1]]; }); }
  function pie(g, [x, y, z], r) { // cream, berry and glowing moon pie
    const [tin, cream, top] = [['#e0a05a', '#fff8ee', '#ff5a5a'], ['#c98146', '#ff9fc4', '#7a4fd0'], ['#7f8fd0', '#7dfcff', '#ffd24a']][g];
    return [[tube(r * 1.1, r * .85, r * .5, 14), tin, [x, y, z]], [new T.TorusGeometry(r * 1.06, r * .13, 7, 18), tin, [x, y + r * .24, z], [1.57, 0, 0]], [ball(r, 12, 8), cream, [x, y + r * .3, z], [0, 0, 0], [1, .6, 1]], [ball(r * .28, 8, 6), top, [x, y + r * .95, z]], ...[0, 1, 2, 3, 4].map(i => [ball(r * .2, 7, 5), g ? top : cream, [x + Math.cos(i * 1.257) * r * .72, y + r * .62, z + Math.sin(i * 1.257) * r * .72]])]; }
  const piggy = () => inked([[ball(1.45, 18, 14), '#ffb3c7', [0, 1.45, 0]], [ball(1.45, 20, 16), '#ffb3c7', [.1, 3.6, 0], [0, 0, 0], [1, .95, 1.08]], [puffy(.6, .7, 1, .7), '#ff8fae', [1.5, 3.35, 0]], ...[1, -1].flatMap(q => [[ball(.12, 6, 5), LINE, [1.82, 3.38, q * .2]], [cone(.5, .8, 8), '#ff8fae', [.2, 4.9, q * .85], [q * .5, 0, -.3], [.6, 1, 1]], [ball(.3, 12, 10), '#33202c', [1.4, 3.95, q * .62], [0, 0, 0], [.6, 1.2, 1]], [ball(.11, 6, 5), '#ffffff', [1.6, 4.1, q * .55]], [ball(.26, 8, 6), '#ff8fa6', [1.3, 3.2, q * 1], [0, 0, 0], [.4, .7, 1.1]], [puffy(.6, 1.5, .6, .7), '#ffb3c7', [.4, 2.9, q * 1.6], [q * .7, 0, 0]], [puffy(.9, .5, .8, .6), '#ff8fae', [.2, .15, q * .7]]]), [new T.TorusGeometry(.34, .08, 6, 12, Math.PI), LINE, [1.5, 2.9, 0], [Math.PI, 1.57, 0]], [puffy(.4, 1.7, 2.4, .4), '#ffffff', [1.35, 1.35, 0]], ...heart(.62, [1.62, 1.4, 0], '#ff5f7a')], .1);

  /* ---------- the stages ---------- */
  const words = (t, w, h, bg, fg) => { const m = drawn(512, Math.round(512 * h / w), (g, a, b) => { g.fillStyle = bg; g.beginPath(); g.roundRect(6, 6, a - 12, b - 12, 34); g.fill(); g.strokeStyle = fg; g.lineWidth = 8; g.beginPath(); g.roundRect(20, 20, a - 40, b - 40, 24); g.stroke(); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; let z = b * .62; do { g.font = '400 ' + z + 'px "Lilita One",Figtree,sans-serif'; z -= 4; } while (g.measureText(t).width > a - 80 && z > 20); g.fillText(t, a / 2, b / 2 + 4); }); const q = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshLambertMaterial({ map: m, transparent: true, emissive: '#444' })); return q; };
  // A shop front, 19 wide, facing +x. Its two windows, door and flat roof line up with the hiding places.
  function house(g, i, r) {
    const wall = [['#ffc58f', '#a9ddcf', '#f7b0a0', '#ffe09a', '#bcd4f5', '#e8b98a'], ['#e88fae', '#8fa5e8', '#f0b27a', '#9fd6b4', '#c79be0', '#f09a8f'], ['#c9d2ee', '#a9b8e6', '#d9c9f0', '#b9e0ea', '#e6d3e6', '#aebfe0']][g][i % 6], trim = ['#fff3e0', '#fff0d0', '#eef3ff'][g], wood = ['#a5673a', '#7a4a5e', '#6d7aa8'][g], A = [[box(8, 20, 19, .14), wall, [-4, 10, 0]], [box(9.2, 1.3, 20.2, .3), trim, [-4, 20.3, 0]], [box(.7, .7, 19.4, .4), trim, [.1, 9.6, 0]], [box(.8, 1.6, 19.4, .4), wood, [.1, .7, 0]]], hue = ['#ff8d7d', '#ffd24a', '#7fd0c0'][(i + g) % 3];
    if (g === 0) for (let y = 2.6; y < 20; y += 1.45) A.push([box(.18, .14, 18.6, .6, 8, 4), '#00000022' && '#e8a873', [.08, y, 0]]);
    if (g === 1) for (let k = 0; k < 30; k++) A.push([box(.2, .55, 1.3, .5, 6, 4), k % 2 ? trim : wood, [.08, 2.5 + r() * 16, (r() - .5) * 17]]);
    if (g === 2) for (let k = 0; k < 14; k++) A.push([ball(.22, 6, 5), '#6d7aa8', [.1, k < 7 ? 18.8 : 10.8, (k % 7 - 3) * 2.9]]);
    for (const z of [5.5, -5.5]) { A.push([box(.7, 7, 7, .3), trim, [.15, 15, z]], [box(.6, 5.6, 5.6, .25), g === 1 ? '#5a3a5e' : g === 2 ? '#2f3560' : '#6b4436', [.38, 14.9, z]], [box(2, .7, 7.6, .4), wood, [1, 11.8, z]], ...[1, -1].map(q => [box(.5, 6, 1.5, .4), hue, [.35, 15, z + q * 4.1]]), ...[-2.4, -1.2, 0, 1.2, 2.4].map((q, k) => g === 2 ? [ball(.26, 6, 5), k % 2 ? '#7dfcff' : '#ffd24a', [1.8, 12.3, z + q]] : [ball(.5, 8, 6), k % 2 ? '#ff9fc0' : '#7fd487', [1.5, 12.4, z + q]])); }
    A.push([box(.7, 8.4, 6, .3), trim, [.15, 4.2, 0]], [box(.6, 7.4, 4.9, .25), g === 1 ? '#5a3a5e' : g === 2 ? '#2f3560' : '#6b4436', [.38, 4, 0]], [box(3, .5, 6.6, .5), wood, [1.4, .2, 0]]); for (const z of [7, -7]) A.push([box(.5, 5, 3.6, .3), trim, [.15, 4.6, z]], [box(.4, 4.2, 2.8, .3), ['#a9e6ff', '#ffe08a', '#7dfcff'][g], [.32, 4.6, z]], [box(.45, .22, 2.8, .5), trim, [.45, 4.6, z]], [box(.45, 4.2, .22, .5), trim, [.45, 4.6, z]]);
    for (let k = 0; k < 9; k++) A.push([box(3.2, .5, 2.15, .4, 8, 6), k % 2 ? '#ffffff' : hue, [1.5, 9.3, (k - 4) * 2.1], [0, 0, -.36]], [ball(.55, 8, 6), k % 2 ? '#ffffff' : hue, [2.95, 8.6, (k - 4) * 2.1], [0, 0, 0], [.4, .8, 1.9]]);
    for (const z of [9, -9]) A.push([ball(.75, 10, 8), g === 0 ? '#fff0a8' : g === 1 ? '#ff9a5a' : '#7dfcff', [1.4, 7.4, z], [0, 0, 0], [1, g === 1 ? 1.25 : 1, 1]], [box(1.6, .2, .2), LINE, [.7, 8.4, z]]);
    if (g === 0) A.push([box(.7, 4, 11, .35), wall, [.1, 22, 0]], [box(.9, .8, 11.6, .4), trim, [.1, 24, 0]]); if (g === 1) A.push(...[1, 0, -1].map(q => [box(9.6, 1, 6.8, .4), q ? '#d9626a' : '#e88a7a', [-3.8, 21, q * 6.6]])); if (g === 2) A.push([ball(2.6, 16, 10), '#dfe8ff', [-4, 21, 5], [0, 0, 0], [1, .7, 1]], [tube(.16, .16, 5, 6), '#6d7aa8', [-4, 23, -5]], [ball(.5, 8, 6), '#ff6a5a', [-4, 25.6, -5]]);
    return plain(A);
  }
  // Something to hide behind, 6.5 wide and 4 tall, facing +x
  function blind(g, k) {
    const A = []; if (g === 0) { if (k % 2) A.push([box(3, 3.8, 6.4, .35), '#f3cf73', [0, 1.9, 0]], ...[-1.9, 0, 1.9].map(z => [box(3.1, 3.95, .3, .35), '#c98d3f', [0, 1.9, z]]), ...[0, 1, 2, 3, 4, 5, 6].map(i => [box(.2, .16, 1.4, .6, 6, 4), '#ffe9a8', [1.5, .6 + i * .5, (i * 1.9 % 5) - 2.4], [i % 2 ? .2 : -.2, 0, 0]])); else for (const z of [-1.7, 1.7]) A.push([tube(1.55, 1.55, 3.9, 18), '#b8733f', [0, 1.95, z]], ...[.6, 1.95, 3.3].map(y => [tube(1.64, 1.64, .34, 18), '#7f8aa5', [0, y, z]]), ...smile(1.6, 1.62, 2.6, 1.3).map(([g2, c, [x, y, w], t, q]) => [g2, c, [x, y, w + z], t, q])); }
    if (g === 1) { A.push([box(2.8, 2.6, 6.4, .25), k % 2 ? '#c98d5a' : '#8fa5e8', [0, 1.3, 0]], [box(3.1, .5, 6.8, .4), '#fff0d0', [0, 2.7, 0]]); const c = [['#ff9a4d', '#ffd24a'], ['#ff6a5a', '#7fd487'], ['#a9e07a', '#ff9fc0'], ['#ffd24a', '#ff8d7d']][k % 4]; for (let i = 0; i < 14; i++) A.push([ball(.62, 9, 7), c[i % 2], [(i % 2) * 1.1 - .5, 3.25 + (i > 8 ? .7 : 0), (i % 9 - 4) * .68]]); A.push([box(.2, 1.4, 3, .4), '#fff8ee', [1.5, 1.4, 0]], ...heart(.42, [1.65, 1.4, 0], '#ff6a5a')); }
    if (g === 2) { if (k % 2) A.push([box(3, 3.9, 6.4, .3), '#8f9bd0', [0, 1.95, 0]], [box(3.1, .5, 6.5, .4), '#ffd24a', [0, 3.2, 0]], ...[-2, 0, 2].map(z => [ball(.4, 8, 6), '#7dfcff', [1.5, 1.7, z]]), ...[-2.2, -1.1, 0, 1.1, 2.2].map(z => [box(.2, .6, .5, .4), LINE, [1.55, 3.2, z], [.6, 0, 0]])); else for (const [z, h, a] of [[-2, 4.6, .15], [0, 5.2, -.05], [2, 4.4, -.2], [-1, 3.4, .3], [1.1, 3.6, -.3]]) A.push([cone(1.15, h, 6), z % 2 ? '#c9a5ff' : '#8fe8ff', [z % 2 ? .6 : 0, h / 2 - .3, z], [a, 0, 0]], [cone(1.15, 1.2, 6), z % 2 ? '#c9a5ff' : '#8fe8ff', [z % 2 ? .6 : 0, -.2, z], [Math.PI, 0, 0]]); }
    return inked(A, .1, g === 2 && !(k % 2) ? { emissive: '#23305a' } : {});
  }
  const sets = [];
  function stage(g) {
    const G = new T.Group(), r = seeded(17 + g * 31), night = g > 0, move = []; const dome = sky(...[['#6fc3f7', '#fff0d9', '#fff0a8'], ['#2f2c6e', '#e58fb4', '#fff0c0'], ['#1b1a48', '#6f5fae', null]][g]); G.add(dome); G.fog = new T.Fog(['#ffeeda', '#c98ab8', '#5f5399'][g], 90, 420);
    G.add(new T.HemisphereLight(['#ffffff', '#ffe6f2', '#e4e8ff'][g], ['#d9b48a', '#8a6aa0', '#8f86c0'][g], [2.3, 2.3, 2.3][g])); const sun = new T.DirectionalLight(['#fff1d6', '#ffdcb8', '#fff'][g], [2, 1.7, 2][g]); sun.position.set(-60, 90, 70); G.add(sun);
    { const p = new T.PlaneGeometry(900, 500, 1, 1); p.rotateX(-Math.PI / 2); const m = cover(g === 2, 1); const f = new T.Mesh(lie(p, g ? 30 : 34), new T.MeshLambertMaterial({ color: ['#ffd79a', '#a98cc8', '#d3d2ee'][g], map: m })); f.position.set(90, -.02, -150); G.add(f); }
    { const tar = drawn(256, 512, (c, w, h) => { const f = seeded(5 + g); c.fillStyle = ['#eab877', '#7f6fa5', '#a9a8d0'][g]; c.fillRect(0, 0, w, h); if (g === 1) for (let y = 0; y < 8; y++) for (let x = 0; x < 4; x++) { c.fillStyle = (x + y) % 2 ? '#8d7cb5' : '#9a89c0'; c.beginPath(); c.roundRect(x * 64 + 3 + (y % 2) * 32, y * 64 + 3, 58, 58, 12); c.fill(); } for (let i = 0; i < 260; i++) dot(c, f() * w, f() * h, 1 + f() * 2.4, 1 + f() * 2, i % 2 ? '#ffffff40' : '#5a3a4a22'); if (g !== 1) for (const x of [70, 186]) { c.strokeStyle = '#5a3a4a22'; c.lineWidth = 12; c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); } }); tar.repeat.set(1, 14); const m = new T.Mesh(new T.PlaneGeometry(26, 420), new T.MeshLambertMaterial({ map: tar })); m.rotation.set(-Math.PI / 2, 0, Math.PI / 2); m.position.set(90, .02, -27); G.add(m); }
    const names = [['Quack Bank', 'Saloon', 'Pie Shop', 'Hat Store', 'Feather Inn', 'Stables'], ['Noodle Bar', 'Tea House', 'Fruit Stand', 'Lantern Co', 'Dumplings', 'Toy Stall'], ['Moon Cafe', 'Bolt Garage', 'Star Lab', 'Oil Bar', 'Rocket Shop', 'Crater Inn']][g];
    for (let st = -1; st < 4; st++) for (const q of [0, 1]) { const x = st * GAP + (q ? 16.5 : -16.5), i = (st + 1) * 2 + q; if (st < 0 && !q || st > 2 && q) continue; add(G, at(house(g, i, r), x, 0, -51, FRONT)); const w = words(names[(i + 4) % 6], 9.4, 2.7, ['#8a4f34', '#5a3a78', '#33407a'][g], ['#ffe9b0', '#ffd9e8', '#9ff3ff'][g]); w.position.set(x, g === 0 ? 22 : 10.6, -50.1 + (g ? 1.2 : 0)); if (g) w.scale.setScalar(.74); G.add(w); }
    // in between the stops: more houses further back, trees and lamps
    for (let st = -1; st < 3; st++) add(G, at(house(g, st + 7, r), st * GAP + 45, 0, -62, FRONT)), add(G, at(house(g, st + 9, r), st * GAP + 66 - 45, 0, -96, FRONT, 1.1)), add(G, at(house(g, st + 12, r), st * GAP - 22, 0, -98, FRONT, 1.15));
    SPOTS.filter(v => v[0] === 'cover').forEach(([, x, , d], k) => { for (let st = 0; st < 3; st++) { const b = add(G, at(blind(g, k + st), st * GAP + x, 0, -(d - 2.1), FRONT)); b.rotation.y += (r() - .5) * .12; } });
    // the low wall Martel ducks behind
    for (let i = -4; i < 34; i++) { const x = i * 6.4 + (i % 2) * .4, k = Math.abs(i * 7 % 5); if (g === 0) add(G, at(inked([[box(1.6, 1.9, 6.2, .4), k % 2 ? '#d9a06b' : '#c98d58', [0, .7, 0]], [box(1.8, .5, 6.5, .5), '#f0c08a', [0, 1.75, 0]], ...[-2.4, 2.4].map(z => [ball(.17, 6, 5), LINE, [-.85, .9, z]])], .06), x, 0, -HD - 3.6, FRONT)); else if (g === 1) add(G, at(inked([[box(1.6, 1.9, 6.2, .3), ['#ff9f8f', '#8fa5e8', '#ffd98a'][k % 3], [0, .7, 0]], [box(1.8, .5, 6.5, .5), '#fff0d0', [0, 1.75, 0]]], .06), x, 0, -HD - 3.6, FRONT)); else add(G, at(inked([[box(1.6, 1.9, 6.2, .35), '#c9d2ee', [0, .7, 0]], [box(1.8, .5, 6.5, .5), '#ffd24a', [0, 1.75, 0]], [ball(.2, 6, 5), '#7dfcff', [-.85, .8, 0]]], .06), x, 0, -HD - 3.6, FRONT)); }
    const line = (n, d0, d1, k = 1) => i => { const x = -60 + i * 300 / n + r() * 8, u = ((x + 45) % GAP + GAP) % GAP - 45; return Math.abs(u) < 29 && d1 < 70 ? null : [x, 0, -(d0 + r() * (d1 - d0)), FRONT + (r() - .5) * .5, k * (.8 + r() * .5)]; };
    const rowOf = (parts, n, d0, d1, k, o, sh) => { const f = line(n, d0, d1, k); let i = 0; return many(G, parts, n, () => i >= n * 3 ? [-400, -50, 0, 0, .01] : f(i++ % n + r()), o, sh); };
    if (g === 0) {
      const cactus = [[puffy(2, 7.4, 2, .75, 14, 12), '#7fcf86', [0, 3.6, 0]], ...[1, -1].flatMap(q => [[puffy(1.3, 1.2, 2, .7), '#7fcf86', [0, 3.6 + q * .5, q * 1.6]], [puffy(1.3, 2.8, 1.3, .7), '#8fdc96', [0, 4.8 + q * .5, q * 2.4]]]), [ball(.5, 8, 6), '#ff9fc0', [0, 7.4, 0]], [ball(.4, 8, 6), '#ff9fc0', [0, 6.7, 2.4]], ...smile(2, 1, 4.6, 1.1)]; rowOf(cactus, 22, 30, 60, 1, {}, 2); rowOf(cactus, 30, 74, 150, 1.5, {}, 2);
      for (let i = 0; i < 9; i++) { const c = ['#f0a86c', '#e89a6c', '#f5bb80'][i % 3]; add(G, at(plain([[box(26, 34, 40, .4, 22, 16), c, [0, 14, 0]], [box(27, 5, 41, .4), '#ffd6a0', [0, 24, 0]], [box(22, 8, 34, .4), '#ffe3b8', [0, 32, 0]], ...smile(20, 13.2, 15, 1.1)]), -110 + i * 52, 0, -190 - (i * 37 % 60), FRONT, .8 + (i * 13 % 7) * .09)); }
      const train = add(G, new T.Group()); [['#ff8d7d', 0], ['#8fc7ff', 1], ['#ffd76b', 1], ['#9fe39a', 1]].forEach(([c, k], i) => add(train, at(plain([[box(12, 5.4, 6, .4), c, [0, 4, 0]], [box(12.4, .8, 6.3, .5), '#fff3e0', [0, 6.6, 0]], ...[-3.6, 0, 3.6].flatMap(x => [[tube(1.4, 1.4, .8, 14), '#5b4a58', [x, 1.2, 3], [1.57, 0, 0]], [tube(.6, .6, .9, 10), SUN, [x, 1.2, 3.1], [1.57, 0, 0]]]), ...(k ? [-3, 0, 3].map(x => [box(2, 2, .4, .4), '#a9e6ff', [x, 4.6, 3]]) : [[box(4, 4, 5.6, .4), '#fff3e0', [-3, 8, 0]], [tube(.9, .7, 3.4, 12), LINE, [3, 8, 0]], ...smile(4, 6.05, 4.2, 1)])]), -i * 14, 0, 0))); move.push(t => { train.position.set(((t * 16) % 420) - 100, 0, -76); }); const smoke = many(G, [[ball(1, 8, 6), '#ffffff']], 1, () => [-900, 0, 0, 0, .1]);
      const weed = [0, 1, 2].map(i => add(G, at(plain([[new T.TorusGeometry(1.3, .16, 5, 14), '#c98d58'], [new T.TorusGeometry(1.2, .16, 5, 14), '#d9a06b', [0, 0, 0], [1.2, .4, 0]], [new T.TorusGeometry(1.2, .16, 5, 14), '#b87746', [0, 0, 0], [.4, 1.4, 0]]]), 0, 0, 0))); move.push(t => weed.forEach((m, i) => { m.position.set(((t * (7 + i) + i * 90) % 330) - 70, 1.3 + Math.abs(Math.sin(t * 3 + i)) * 1.4, -24 - i * 3); m.rotation.z = -t * 4; }));
      G.dust = drift(G, 160, 300, 40, ['#ffe9c0', '#ffffff'], .35);
    } else if (g === 1) {
      const lamp = [[puffy(1.9, 2.3, 1.9, .7, 14, 10), '#ff9a5a', [0, 0, 0]], [tube(.8, .8, .3, 12), '#7a4a34', [0, 1.2, 0]], [tube(.8, .8, .3, 12), '#7a4a34', [0, -1.2, 0]], [tube(.06, .06, 1.4, 4), SUN, [0, -2, 0]], ...smile(1.9, .92, 0, 1.2)], spots = []; for (let row = 0; row < 3; row++) for (let i = 0; i < 40; i++) { const q = i % 10 / 10; spots.push([-60 + i * 7.4, 20.5 + row * 2 - Math.sin(q * Math.PI) * 3, -39 - row * 5, FRONT, .8 + (i * 7 % 5) * .07]); } const ls = many(G, lamp, spots.length, i => spots[i], { emissive: '#7a3410' });
      const ropes = []; for (let row = 0; row < 3; row++) for (let i = 0; i < 39; i++) { const a = spots[row * 40 + i], b = spots[row * 40 + i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]); ropes.push([tube(.07, .07, l, 4), LINE, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 1.5, a[2]], [0, 0, Math.atan2(b[1] - a[1], b[0] - a[0]) + 1.57]]); } G.add(plain(ropes));
      const tree = [[puffy(1.4, 5, 1.4, .8, 10, 8), '#8a5a6a', [0, 2, 0]], [ball(3.4, 14, 11), '#ffa8cb', [0, 6.6, 0]], [ball(2.4, 12, 9), '#ff94bd', [.6, 5.7, 2.4]], [ball(2.4, 12, 9), '#ffc4dc', [-.4, 5.8, -2.4]], [ball(2, 12, 9), '#ffd6e6', [0, 9, .3]], ...smile(3.4, 3.1, 6.2, 1.1)]; rowOf(tree, 20, 32, 58, 1, { emissive: '#3a1830' }, 3); rowOf(tree, 34, 76, 140, 1.5, { emissive: '#3a1830' }, 3);
      const cart = add(G, plain([[box(5, 3, 9, .3), '#ff8d7d', [0, 3, 0]], [box(5.4, .6, 9.4, .4), '#fff0d0', [0, 4.6, 0]], ...[-3, 3].map(z => [tube(1.6, 1.6, .7, 16), '#5b4a58', [2.4, 1.6, z], [0, 0, 1.57]]), ...[-4, 4].map(z => [tube(.16, .16, 6, 6), '#fff0d0', [-1, 7.5, z]]), ...[0, 1, 2, 3, 4].map(i => [box(6, .4, 2.1, .4), i % 2 ? '#ffffff' : '#ff8d7d', [0, 10.4, (i - 2) * 2], [0, 0, -.2]]), ...[-2, 0, 2].map(z => [tube(1, .8, 1.2, 12), '#fff8ee', [.6, 5.4, z]]), ...smile(3, 2.55, 3, 1.1)])); at(cart, 45, 0, -34, FRONT); const steam = puffs(G, 40); move.push((t, dt) => { if (Math.random() < dt * 6) steam.add(45 + rnd(-2, 2), 6.5, -33.5, '#ffffff', .8, 0, 3, 0, 1.4); steam.tick(dt); });
      for (let i = 0; i < 12; i++) add(G, at(plain([[ball(26, 22, 14), ['#7a5f9e', '#8a6aa8', '#6b5596'][i % 3], [0, 0, 0], [0, 0, 0], [1, .9, 1.3]], ...smile(26, 25, 9, .8)]), -130 + i * 42, -3, -190 - (i * 41 % 50), FRONT)); G.dust = drift(G, 260, 300, 44, ['#ffe98a', '#ffc4d8', '#ffffff'], .55);
    } else {
      const planet = add(G, plain([[ball(30, 34, 24), '#7fc4ff'], [ball(14, 16, 12), '#9fe39a', [22, 8, 10], [0, 0, 0], [.6, .8, 1]], [ball(12, 16, 12), '#9fe39a', [23, -10, -9], [0, 0, 0], [.55, .7, 1]], ...smile(30, 29.6, 0, 1.25)])); at(planet, 40, 92, -330, FRONT); const ringed = add(G, plain([[ball(15, 26, 18), '#ffc27a'], [new T.TorusGeometry(24, 1.9, 6, 48), '#ffe9c0', [0, 0, 0], [1.25, 0, .2], [1, 1, .4]], ...smile(15, 14.8, 0, 1.2)])); at(ringed, 190, 76, -300, FRONT + .2); move.push(t => { planet.position.y = 92 + Math.sin(t * .4) * 2; ringed.rotation.z = Math.sin(t * .3) * .08; });
      const rocket = [[puffy(4.4, 13, 4.4, .75, 18, 16), '#ffffff', [0, 9, 0]], [cone(1.9, 4, 14), '#ff6a5a', [0, 16.4, 0]], [ball(1.1, 12, 9), '#7dfcff', [2, 10.6, 0], [0, 0, 0], [.4, 1, 1]], [new T.TorusGeometry(1.1, .26, 7, 18), '#8f9bd0', [2.1, 10.6, 0], [0, 1.57, 0]], ...[0, 1, 2].map(i => [box(.6, 5, 3.4, .5), '#ff6a5a', [Math.cos(i * 2.094) * 2.4, 3.6, Math.sin(i * 2.094) * 2.4], [0, -i * 2.094 + 1.57, 0]]), [tube(1.4, 1.8, 1.6, 12), '#6d7aa8', [0, 1.8, 0]], ...smile(3, 2.2, 7.2, 1)]; rowOf(rocket, 9, 34, 58, .9, {}, 3); rowOf(rocket, 12, 80, 140, 1.8, {}, 3);
      const crystal = [[-1.4, 4, .2], [0, 5.6, 0], [1.4, 3.8, -.25], [.5, 2.8, .3]].map(([z, h, a], i) => [cone(1, h, 6), i % 2 ? '#c9a5ff' : '#8fe8ff', [i % 2 ? .5 : 0, h / 2 - .2, z], [a, 0, 0]]); rowOf(crystal, 26, 28, 58, .8, { emissive: '#2b3a6a' }, 2); rowOf(crystal, 40, 74, 170, 1.6, { emissive: '#2b3a6a' }, 2);
      many(G, [[new T.TorusGeometry(3, .7, 8, 26), '#e4e3f8', [0, .1, 0], [1.57, 0, 0]], [tube(2.8, 2.8, .1, 24), '#a9a8d0', [0, .1, 0]]], 40, i => [-70 + i * 8 + r() * 5, 0, -(20 + r() * 9) - (i % 3) * 32, 0, .5 + r() * .9]); for (let i = 0; i < 12; i++) add(G, at(plain([[ball(24, 20, 12), i % 2 ? '#a5a3d6' : '#b9b6e2', [0, 0, 0], [0, 0, 0], [1, .8, 1.3]], ...smile(24, 23, 8, .8)]), -130 + i * 42, -3, -190 - (i * 41 % 50), FRONT));
      const st = drift(G, 420, 700, 260, ['#ffffff', '#ffe98a', '#b8f5ff'], 1.6); G.dust = () => st(0, 0); const ufo = add(G, plain([[ball(3, 18, 12), '#7dfcff', [0, 1, 0]], [ball(6, 24, 12), '#c9a5ff', [0, 0, 0], [0, 0, 0], [1, .34, 1]], ...[0, 1, 2, 3, 4, 5, 6, 7].map(i => [ball(.6, 8, 6), SUN, [Math.cos(i * .785) * 5, -.4, Math.sin(i * .785) * 5]]), ...smile(3, 2.9, 1.4, 1)])); move.push(t => { ufo.position.set(90 + Math.sin(t * .23) * 130, 40 + Math.sin(t * .9) * 4, -110); ufo.rotation.y = FRONT + Math.sin(t) * .3; });
    }
    if (g < 2) for (let i = 0; i < 12; i++) { const m = add(G, new T.Mesh(join(cloudy(10, 1)), new T.MeshLambertMaterial({ vertexColors: true, emissive: g ? '#7a5a90' : '#b9b9c4', fog: false }))), x = -110 + i * 38; at(m, x, 58 + (i * 23 % 40), -200 - (i * 31 % 60), FRONT, .8 + (i * 7 % 5) * .13); move.push(t => { m.position.x = x + Math.sin(t * .1 + i) * 8; }); }
    // barrels that go bang, one set per stop; and this stage's boss
    G.tnt = [0, 1].map(() => add(G, inked([[tube(1.5, 1.5, 3.7, 18), '#ff5a4d', [0, 1.9, 0]], ...[.5, 3.3].map(y => [tube(1.6, 1.6, .36, 18), '#5b4a58', [0, y, 0]]), [box(.5, 1.5, 2.5, .4), '#fff3e0', [1.35, 1.9, 0]], ...star(.55, [1.7, 1.9, 0]), [tube(.1, .1, 1, 6), LINE, [0, 4.2, 0], [0, 0, .4]], [ball(.26, 8, 6), SUN, [-.2, 4.7, 0]]], .09)));
    const boss = add(G, new T.Group()), big = foe(g, { tough: 0 }); big.scale.setScalar(3.1); boss.add(big); const crown = inked([[tube(1.5, 1.3, .8, 20), SUN, [0, 0, 0]], ...[0, 1, 2, 3, 4, 5, 6].map(i => [cone(.42, 1.1, 8), SUN, [Math.cos(i * .898) * 1.35, .8, Math.sin(i * .898) * 1.35]]), ...[0, 1, 2, 3, 4, 5, 6].map(i => [ball(.2, 8, 6), i % 2 ? '#ff5a7a' : '#5ad1ff', [Math.cos(i * .898) * 1.5, .1, Math.sin(i * .898) * 1.5]])], .07); crown.position.set(0, g === 0 ? 18.4 : g === 1 ? 15.6 : 15.8, 0); crown.scale.setScalar(2.2); boss.add(crown); const spot = plain([[new T.TorusGeometry(1.5, .36, 9, 26), '#ffffff', [0, 0, 0], [0, 1.57, 0]], [ball(1.15, 14, 10), '#ff5a4d', [0, 0, 0], [0, 0, 0], [.35, 1, 1]], [ball(.5, 10, 8), '#ffffff', [.3, 0, 0], [0, 0, 0], [.35, 1, 1]]], { emissive: '#5a1410' }); G.add(spot); G.boss = boss; G.big = big; G.spot = spot; G.crown = crown;
    const mk = (o, n) => pool(G, () => foe(g, o), n); G.pools = { bad: mk({}, 4), tough: mk({ tough: 1 }, 2), gold: mk({ gold: 1 }, 1), fly: mk({ fly: 1 }, 3), run: mk({}, 1), pal: pool(G, piggy, 1) }; G.bolts = pool(G, () => inked(pie(g, [0, 0, 0], 1), .08), 4); G.move = move; G.dome = dome; Sc.add(G); return G;
  }

  const heroes = s.ps.map(hero), lookKey = p => p.ci + '/' + (p.lk || ''); heroes.forEach(h => { h.key = lookKey(h.p); }); const pf = puffs(Sc, 420, 1); let tm = 0; const confetti = ['#ff9fb5', '#ffd76b', '#8fc7ff', '#9fe39a', '#ffffff'], feathers = ['#fff6cf', '#ffe066', '#ffffff'];
  let side = 0, shown = -1; const use = g => { if (shown === g) return; sets[g] ||= stage(g); sets.forEach((S, i) => { if (S) S.visible = i === g; }); Sc.fog = sets[g].fog; shown = g; }; use(s.sg);
  return { scene: Sc, sync(dt) {
    tm += dt; use(s.sg); const S = sets[s.sg], f = Math.random, dying = e => clamp(e.t / .55, 0, 1); S.move.forEach(m => m(calm ? 20 : tm, dt)); S.dust?.(tm, s.sg === 1 ? 2.5 : 1.2);
    for (const k in S.pools) S.pools[k](s.foes.filter(e => e.k === k), (m, e) => { const d = e.st === 'dead' ? dying(e) : 0, wob = calm ? 0 : Math.sin(tm * 6 + e.sd); m.position.set(e.X, e.Y + d * 5 * Math.sin(d * Math.PI), -e.D); m.rotation.set(0, FRONT, 0); let u = 1;
      if (e.sp === 'cover') { m.position.y = lerp(-4.6 * e.z, .9, e.u) + (e.st === 'dead' ? d * 4 : 0); } else if (e.sp === 'run') { m.rotation.y = e.d > 0 ? 0 : Math.PI; m.position.y = Math.abs(Math.sin(tm * 11)) * 1.1; m.rotation.z = Math.sin(tm * 11) * .1; } else if (e.sp === 'fly') m.rotation.x = wob * .1; else u = e.u < .02 ? .001 : e.u + Math.sin(e.u * Math.PI) * .22;
      if (e.st === 'aim' && e.w > .6) m.rotation.z = -Math.sin((e.w - .6) * 7) * .16; else if (e.st !== 'dead') m.rotation.x += wob * .05; if (e.st === 'dead') { m.rotation.x = d * (e.spin || 1) * 9; u *= 1 - d * .9; } if (e.k === 'pal' && e.st !== 'dead') m.rotation.x = wob * .14; if (e.hit > 0) u *= 1.12; m.scale.setScalar(Math.max(.001, u * e.z)); });
    S.bolts(s.bolts, (m, b) => { m.position.set(b.X, b.Y, -b.D); const a = tm * 6 + b.a; m.rotation.set(.35 + Math.sin(a) * .35, tm * 5, Math.cos(a) * .35); });
    S.tnt.forEach((m, i) => { const q = s.brs[i]; m.visible = !!q && !q.dead; if (q) { m.position.set(q.X, 0, -q.D); m.rotation.y = FRONT; } });
    const B = s.boss; S.boss.visible = !!B && B.u > .01; S.spot.visible = !!B && B.hp > 0 && B.u > .9; if (B) { const w = calm ? 0 : Math.sin(tm * 3); S.boss.position.set(B.X, lerp(-22, 0, B.u) + Math.abs(w) * .5, -B.D - 1); S.boss.rotation.set(w * .05, FRONT, B.hp <= 0 ? Math.sin(tm * 14) * .12 : -B.tell * .2); S.big.scale.set(3.1, 3.1 * (1 + w * .02 + (B.hit > 0 ? .05 : 0)), 3.1); const [x, y] = weak(B); S.spot.position.set(B.X + x, y, -B.D + 5); S.spot.rotation.y = FRONT; S.spot.scale.setScalar(1 + (calm ? 0 : Math.sin(tm * 9) * .08)); if (B.hp <= 0 && f() < dt * 24) pf.burst(B.X + rnd(-7, 7), rnd(3, 16), -B.D + 6, confetti, 8, 16, .7, .9); }
    // heroes
    const intro = s.t === 0 ? clamp(((s.cnt ?? 3.4) - 1.5) / .7, 0, 1) : 0, look = Math.max(intro, s.face * (s.t > 0 ? 1 : 0)), k = hs(s), going = s.ph === 'move' && s.pt > .7 && s.pt < 2.9, party = s.ph === 'clear' || s.ph === 'win';
    heroes.forEach((h, i) => { if (h.key !== lookKey(h.p)) { Sc.remove(h.G, h.sh); for (const g of [h.G, h.sh]) g.traverse(o => { o.geometry?.dispose(); }); h = heroes[i] = Object.assign(hero(h.p), { key: lookKey(h.p) }); } const p = h.p, X = s.cx + hx(s, i), ax = s.cx + (p.px - 800) * 40 / F, ay = CY - (p.py - 450) * 40 / F, yaw = Math.atan2(ax - X, 40 - HD), out = p.hearts <= 0, w = calm ? 0 : Math.sin(tm * 3 + p.w);
      const hop = party || intro > .5 ? Math.abs(Math.sin(tm * 6 + i)) * (calm ? 0 : .7) : going ? Math.abs(Math.sin(tm * 10 + i)) * .6 : 0; h.G.position.set(X, (hop - p.dk * 3.6 - (out ? 2.4 : 0)) * k + lift(s) * (1 - look), -HD); h.G.scale.setScalar(k); h.G.rotation.y = lerp(going ? 0 : BACK - yaw * .8, FRONT, look); h.G.rotation.z = out ? .25 : 0; h.hd.rotation.set(w * .04 + (out ? Math.sin(tm * 3) * .3 : 0), Math.sin(tm * 1.7 + i) * .08 * look, 0); h.hd.position.y = 5.45 + w * .05;
      h.arm.rotation.set(0, lerp(-yaw * .2, party ? -.75 : 0, look), lerp(Math.atan2(ay - 3 * k - lift(s), 40 - HD), party ? 1.1 + Math.sin(tm * 8 + i) * .2 : .3, look) + Math.max(0, p.fl) * 3); const cheer = Math.max(look, party ? 1 : 0), sway = calm ? 0 : Math.sin(tm * 5 + i) * .1; h.left.rotation.set(0, lerp(-.75 + yaw * .1, -.18, cheer), lerp(-.35, .42 + sway, cheer)); h.face(tm, out ? 3 : p.ouch > 0 || p.dk > .5 ? 2 : party ? 1 : 0);
      h.guns.forEach((g, j) => { g.visible = j === p.gun; }); h.stars.visible = out; h.stars.rotation.y = tm * 3; h.sh.position.set(X, .05, -HD); h.sh.scale.setScalar(k); h.G.visible = !(p.inv > 0 && !out && !calm && p.ouch <= 0 && Math.floor(tm * 10) % 2);
      h.G.updateMatrixWorld(); const m = new T.Vector3(4.7, .15, 0); h.arm.localToWorld(m); p.muz = [800 + (m.x - s.cx) * F / -m.z, 450 - (m.y - CY) * F / -m.z]; if (p.fl > .06) pf.add(m.x, m.y, m.z, f() < .5 ? '#fff6c0' : '#ffb35c', .5, 0, 1, -8, .12); if (party && f() < dt * 5) pf.burst(X + rnd(-4, 4), 9, -HD - 1, confetti, 6, 7, .28, 1.1); });
    for (const e of s.ev.splice(0)) { if (e.k === 'puff') pf.burst(e.e.X, mid(e.e), -e.e.D + 1.5, e.e.k === 'gold' ? ['#ffd24a', '#fff6c0'] : s.sg === 0 ? feathers : confetti, 16, 15, .62, .7); if (e.k === 'spark') pf.burst(e.e.X, mid(e.e), -e.e.D + 2.4, ['#fff6c0', '#ffd24a'], 6, 12, .34, .35); if (e.k === 'boom') pf.burst(e.X, e.Y, -e.D + 1, ['#ffb35c', '#ffe27a', '#ffffff', '#ff8d7d'], 34, 26, 2, .8); if (e.k === 'splat') pf.burst(e.X, e.Y, -e.D, [STAGES[s.sg].splat, '#ffffff'], 12, 10, .5, .5); if (e.k === 'dust') pf.burst(e.X, e.Y, -e.D, ['#ffffff', '#ffe9c0'], 4, 6, .4, .3); }
    pf.tick(dt);
  }, look(cam) {
    const z = s.t === 0 ? clamp(((s.cnt ?? 3.4) - 1.3) / .9, 0, 1) : s.ph === 'clear' || s.ph === 'win' ? clamp(s.pt / .8, 0, 1) : 0, e = z * z * (3 - 2 * z), n = s.ps.length, dx = n < 2 ? hx(s, 0) : 0, near = n < 3 ? 1 : n < 5 ? .55 : .2; cam.fov = lerp(50, 50 - 10 * near, e); side = lerp(side, s.aim && s.t === 0 ? 4.4 : 0, .12); const cx = s.cx + dx * e + side * e; cam.position.set(cx, lerp(CY, 6.6, e), 0); cam.lookAt(cx, lerp(CY, lerp(5.6, 4.6, near), e), -HD); sets[shown].dome.position.copy(cam.position);
  } };
};
