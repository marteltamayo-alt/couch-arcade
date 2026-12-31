// Who's the Quack?: a secret-role game on a cartoon UST campus. The rules, the computer players and the big screen (ward.js is the campus, quackpad.js the phone).
(globalThis.MV ||= {}).quack = 5;
const Quack = ({ W, H, TAU, rnd, clamp, label, rr, say, calm }) => {
  const Q = Ward, hyp = Math.hypot, INK = '#1d1a16', SUN = '#ffc917', KEYS = Object.keys(Q.JOBS), pick = L => L[Math.random() * L.length | 0], mix = L => { L = [...L]; for (let i = L.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [L[i], L[j]] = [L[j], L[i]]; } return L; };
  const SEE = 340, SEEQ = 430, DARK = 150, REACH = 105, KO = 105, TODO = 5, TALK = 75, COLD = 45, SPEED = 245;
  let img = null, dim = {}; const map = () => img ||= Q.sheet(.8);
  const alive = s => s.ps.filter(p => !p.dead), here = p => Q.roomAt(p.px, p.py), dist = (p, q) => hyp(p.px - q.px, p.py - q.py);
  const range = (s, p) => p.hk ? 900 : p.fake ? SEEQ : s.sab?.k === 'dark' ? DARK : SEE, spots = (s, p, x, y, R = range(s, p)) => hyp(p.px - x, p.py - y) < R && Q.sees(p.px, p.py, x, y);
  // Put a player somewhere: the phone moves its own student, so it has to be told
  const put = (p, x, y) => { if (!p.dead) [x, y] = Q.settle(x, y); p.px = p.sx = x; p.py = p.sy = y; p.ep++; p.path = null; p.m = null; };

  const quack = {
    ...Games.quack, wait: () => 0, bg() {}, tune: s => s.ph === 'talk' || s.ph === 'call' || s.ph === 'tally' ? 'boss' : s.ph === 'fin' ? 'silly' : 'spooky',
    init(s) {
      s.id = Math.random() * 1e6 | 0; s.ph = 'role'; s.pt = 6.5; s.bodies = []; s.done = 0; s.sab = null; s.cam = { r: null, t: 12, st: 0 }; s.win = null; s.over = 0; s.mt = null; s.bellT = 18; s.hi = 0; s.alT = 0; s.tick = 0; s.logs = [];
      const n = s.ps.length, men = s.ps.filter(p => !p.bot), pool = mix(men.length > 2 ? men : s.ps), nq = n >= 8 ? 2 : 1; s.wait = nq > 1 ? 63 : n > 6 ? 15 : n > 5 ? 20 : 26;
      s.ps.forEach((p, i) => Object.assign(p, { i, ep: 0, fake: pool.indexOf(p) >= 0 && pool.indexOf(p) < nq, dead: 0, known: 0, home: 0, cd: nq > 1 ? 34 : 14, sabCd: 22, bell: 1, chute: -1, vote: null, jobs: mix(KEYS).slice(0, TODO).map(k => [k, 0]), dir: 1, mv: 0, was: p.bot, m: null, sus: s.ps.map(() => 0), seen: {}, saw: null, old: null, found: 0, busy: 0, was0: null, goal: null, path: null, think: rnd(0, .3), stay: 0 }));
      quack.names(s); s.need = s.ps.filter(p => !p.fake).length * TODO; quack.gather(s);
    },
    // Everyone needs a name of their own to be voted for, also when two friends typed the same one
    names(s) { for (const p of [...s.ps.filter(p => !p.bot), ...s.ps.filter(p => p.bot)]) { if (p.raw === p.nm && p.who && !(p.bot && s.ps.some(q => q !== p && !q.bot && q.who === p.who))) continue; const used = s.ps.filter(q => q !== p && q.who && (p.bot || !q.bot)).map(q => q.who); let n = p.nm; if (used.includes(n)) n = p.bot ? mix(['Taho', 'Turon', 'Polvoron', 'Ensaymada', 'Bibingka', 'Halo', 'Mango', 'Siopao']).find(q => !used.includes(q)) : [2, 3, 4, 5, 6, 7, 8].map(i => `${p.nm} ${i}`).find(q => !used.includes(q)); p.raw = p.nm; p.who = n; } },
    gather(s) { const L = mix(Q.STAND); s.ps.forEach((p, i) => { put(p, ...L[i % L.length]); p.chute = -1; p.goal = null; p.stay = 0; }); },
    // A phone that opened its page anew has to be told where its student stands
    link(p, q) { if (p.from !== q.peer) { if (p.from !== undefined) put(p, p.px, p.py); p.from = q.peer; } p.m = q.m; },
    /* ---------- the rules ---------- */
    act(s, p, k) {
      const [a, b] = String(k).split(':'), roam = s.ph === 'roam', up = !p.dead;
      if (a === 'vote' && s.ph === 'talk' && up && p.vote === null && s.ta > 2) { const v = +b; if (v === -1 || s.ps[v] && !s.ps[v].dead) { p.vote = v; say(s, 'qvote'); } return; }
      if (a === 'say' && s.ph === 'talk' && up) { const q = s.ps[+b]; if (q && q !== p && !q.dead) quack.claim(s, p, `I think it was ${q.who}.`, q, 1.5); return; }
      if (!roam) return;
      if (a === 'done') { const j = p.jobs.find(j => j[0] === b && !j[1]); if (!j || p.fake || hyp(p.px - Q.JOBS[b][1], p.py - Q.JOBS[b][2]) > 260 && !(p.old && s.t < s.backT + 12 && hyp(p.old[0] - Q.JOBS[b][1], p.old[1] - Q.JOBS[b][2]) < 260)) return; /* a meeting can start just as a job is finished, so where they stood counts too */ j[1] = 1; s.done++; quack.check(s); /* no sound here: it would give away who is only pretending */ }
      else if (a === 'ko' && p.fake && up && p.cd <= 0 && p.chute < 0) { const v = s.ps.filter(q => !q.dead && !q.fake && dist(p, q) < KO + 60 && Q.sees(p.px, p.py, q.px, q.py)).sort((x, y) => dist(p, x) - dist(p, y))[0]; if (v) quack.ko(s, p, v); }
      else if (a === 'chute' && p.fake && up) { if (b !== undefined) { const h = Q.CHUTES[+b]; if (p.chute >= 0 && h && h.g === Q.CHUTES[p.chute].g) { p.chute = +b; put(p, h.x, h.y); } } else if (p.chute >= 0) { p.chute = -1; quack.spotted(s, p); } else { const i = Q.CHUTES.findIndex(h => hyp(p.px - h.x, p.py - h.y) < 110); if (i >= 0) { quack.spotted(s, p); p.chute = i; put(p, Q.CHUTES[i].x, Q.CHUTES[i].y); } } }
      else if ((a === 'dark' || a === 'cold') && p.fake && !s.sab && p.sabCd <= 0) { s.sab = { k: a, t: a === 'cold' ? COLD : 0 }; for (const q of s.ps) if (q.fake) q.sabCd = q.hk ? 6 : 38; for (const q of s.ps) if (q.bot) q.goal = null; if (a === 'dark') say(s, 'qdark'); else s.alT = 0; }
      else if (a === 'fix' && up && s.sab && hyp(p.px - Q.FIX[s.sab.k][1], p.py - Q.FIX[s.sab.k][2]) < 200) { s.sab = null; say(s, 'qfix'); for (const q of s.ps) if (q.bot && q.goal?.k === 'fix') q.goal = null; }
      else if (a === 'report' && up) { const v = s.bodies.find(v => hyp(p.px - v.x, p.py - v.y) < 220); if (v) quack.meet(s, p, v); }
      else if (a === 'bell' && up && p.bell && s.bellT <= 0 && s.sab?.k !== 'cold' && hyp(p.px - Q.BELL[0], p.py - Q.BELL[1]) < 200) { p.bell = 0; quack.meet(s, p, null); }
    },
    ko(s, p, v) {
      if (v.hk) { p.cd = 5; return; } v.dead = 1; v.chute = -1; s.bodies.push({ i: v.i, x: v.px, y: v.py, by: p.i, r: here(v)?.t || 'the walkway' }); p.cd = p.hk ? 2 : s.wait * (p.bot ? [1.4, 1, .85, .7][s.cpu] : 1); if (p.bot) { [p.px, p.py] = Q.settle(v.px, v.py); p.goal = null; }
      for (const q of alive(s)) if (q !== p && q.bot && !q.fake && spots(s, q, p.px, p.py) && (s.cpu || Math.random() < .5)) { q.sus[p.i] = 12; q.saw = ['ko', p.i]; q.goal = null; } quack.check(s);
    },
    spotted(s, p) { for (const q of alive(s)) if (q !== p && q.bot && !q.fake && !(q.saw?.[0] === 'ko') && spots(s, q, p.px, p.py)) { q.sus[p.i] = 9; q.saw = ['chute', p.i]; q.goal = null; } },
    check(s) { if (s.win || !s.live && s.t > 240) return s.win; const L = alive(s), f = L.filter(p => p.fake).length, n = L.length - f; if (!f || s.done >= s.need) s.win = 'students'; else if (f >= n) s.win = 'quack'; if (s.win && s.ph === 'roam') quack.fin(s); return s.win; },
    fin(s) { s.ph = 'fin'; s.pt = 6; s.mt = null; s.sab = null; for (const p of s.ps) p.score = !!p.fake === (s.win === 'quack') ? 1 : 0; say(s, s.win === 'quack' ? 'qlose' : 'qwin'); },
    /* ---------- meetings ---------- */
    meet(s, p, v) {
      s.ph = 'call'; s.pt = 3; s.ta = 0; s.mt = { by: p.i, v: v ? v.i : -1, r: v ? v.r : '', say: [], res: null }; for (const q of s.ps) { if (q.dead) q.known = 1; q.vote = null; q.rum = s.ps.map(() => 0); } s.sab = null; say(s, v ? 'qfound' : 'qmeet');
      const L = mix(alive(s).filter(q => q.bot)); L.forEach((q, i) => { q.sayT = 1.2 + i * 2.1 + rnd(0, .8); q.voteT = 7 + L.length * 1.6 + rnd(0, 7); }); s.finder = { p, v, near: v ? Object.entries(p.seen).filter(([i, e]) => s.t - e.t < 9 && !s.ps[i].dead).map(([i]) => +i) : [] }; for (const q of s.ps) q.old = [q.px, q.py]; s.backT = 1e9; quack.gather(s); s.bodies = [];
    },
    claim(s, p, t, q, w) { s.mt.say = s.mt.say.filter(z => z[0] !== p.i); s.mt.say.push([p.i, t]); if (q) for (const o of s.ps) if (o !== p && o !== q) o.rum[q.i] = Math.max(o.rum[q.i], w); say(s, 'pop'); },
    speak(s, p) {
      const f = s.finder, N = i => s.ps[i].who, up = i => !s.ps[i].dead, lately = Object.entries(p.seen).filter(([i, e]) => s.meetT - e.t < 16 && up(i)), last = p.last || [here(p)?.t || 'the Main Building', ''];
      if (p.fake) { const acc = s.mt.say.find(z => z[1].includes(p.who)); if (acc && Math.random() < .8) return quack.claim(s, p, `No! It was ${N(acc[0])}!`, s.ps[acc[0]], 1.2); if (Math.random() < .3) { const o = pick(alive(s).filter(q => !q.fake)); return quack.claim(s, p, `${o.who} was acting odd.`, o, 1); } const j = Q.JOBS[pick(p.jobs)?.[0] || pick(KEYS)]; return quack.claim(s, p, `I was ${j[4]}.`); }
      if (p.saw && up(p.saw[1])) return quack.claim(s, p, p.saw[0] === 'ko' ? `I saw ${N(p.saw[1])} do it!` : `${N(p.saw[1])} came out of a drain!`, s.ps[p.saw[1]], p.saw[0] === 'ko' ? 5 : 4);
      if (f.p === p && f.v) { const o = f.near.find(i => up(i) && i !== p.i); return o !== undefined ? quack.claim(s, p, `I found ${N(f.v.i)}. ${N(o)} was close by.`, s.ps[o], 1.3) : quack.claim(s, p, `I found ${N(f.v.i)} in ${f.v.r}.`); }
      if (lately.length && Math.random() < .5) { const [i, e] = pick(lately); for (const o of s.ps) if (o.bot && !o.fake) o.rum[i] -= .5; return quack.claim(s, p, `I was with ${N(i)}${e.r ? ' in ' + e.r : ''}.`); }
      quack.claim(s, p, last[1] ? `I was ${last[1]}.` : `I was in ${last[0]}.`);
    },
    choose(s, p) {
      const L = alive(s).filter(q => q !== p), sc = q => p.fake ? (q.fake ? -9 : p.rum[q.i] + rnd(0, .8)) : p.sus[q.i] + p.rum[q.i] + rnd(-.4, .6) * [3, 1, .6, .3][s.cpu], b = L.map(q => [q, sc(q)]).sort((a, z) => z[1] - a[1])[0]; const few = alive(s).length <= 3 ? .7 : 0;
      return b && b[1] > 1.5 - few ? b[0].i : -1;
    },
    tally(s) {
      const c = s.ps.map(() => 0); let skip = 0; for (const p of alive(s)) p.vote === null || p.vote < 0 ? skip++ : c[p.vote]++; const m = Math.max(...c), L = c.map((v, i) => [v, i]).filter(v => v[0] === m); const out = m > 0 && m > skip && L.length === 1 ? L[0][1] : -1;
      s.mt.res = { c, skip, out, tie: m > 0 && out < 0 && m >= skip ? 1 : 0 }; s.ph = 'tally'; s.pt = 4.5; say(s, 'count');
    },
    /* ---------- time passing ---------- */
    step(s, dt) {
      s.pt -= dt; quack.names(s); const men = s.ps.some(p => !p.bot && !p.dead);
      for (const p of s.ps) { if (p.was !== p.bot) { p.was = p.bot; put(p, p.px, p.py); p.goal = null; } }
      if (s.ph === 'role') { if (!s.hi && s.t > .5) { s.hi = 1; say(s, 'qrole'); } if (s.pt <= 0) { s.ph = 'roam'; say(s, 'bell'); } return; }
      if (s.ph === 'call') { if (s.pt <= 0) { s.ph = 'talk'; s.pt = men ? TALK : 22; s.ta = 0; s.meetT = s.t - 3; } return; }
      if (s.ph === 'talk') { s.ta += dt; for (const p of alive(s)) if (p.bot) { p.sayT ??= s.ta + 1; p.voteT ??= s.ta + 8; if (p.sayT < s.ta) { p.sayT = 1e9; quack.speak(s, p); } if (p.vote === null && p.voteT < s.ta) { p.vote = quack.choose(s, p); say(s, 'qvote'); } } if (s.pt < 5.5 && s.pt > 1.4 && Math.ceil(s.pt) !== s.tick) { s.tick = Math.ceil(s.pt); say(s, 'qtick'); } if (s.pt > 1.4 && alive(s).every(p => p.vote !== null)) s.pt = 1.4; if (s.pt <= 0) quack.tally(s); return; }
      if (s.ph === 'tally') { if (s.pt <= 0) { s.ph = 'out'; s.pt = 5; const p = s.ps[s.mt.res.out]; if (p) { p.dead = p.known = p.home = 1; say(s, 'qout'); } } return; }
      if (s.ph === 'out') { if (s.pt <= 0) { s.mt = null; if (quack.check(s)) return quack.fin(s); s.ph = 'roam'; s.backT = s.t; s.bellT = 15; for (const p of s.ps) { p.cd = p.hk ? 2 : Math.max(p.cd, 13); p.sabCd = Math.max(p.sabCd, 12); p.sus = p.sus.map(v => v > 8 ? v : v * .6); p.seen = {}; p.sayT = p.voteT = null; } } return; }
      if (s.ph === 'fin') { if (s.pt <= 0) s.over = 1; return; }
      /* the shift itself */
      s.bellT = Math.max(0, s.bellT - dt); if (s.sab?.k === 'cold' && (s.alT -= dt) <= 0) { s.alT = 2.6; say(s, 'qalarm'); } if (s.sab?.k === 'cold' && (s.sab.t -= dt) <= 0) { s.win = 'quack'; return quack.fin(s); }
      const c = s.cam; if ((c.t -= dt) <= 0) { if (c.st === 0) { c.st = 1; c.t = 3; c.r = pick(Q.ROOMS.filter(r => r.k !== c.r)).k; } else if (c.st === 1) { c.st = 2; c.t = 7; } else { c.st = 0; c.t = 14; } }
      for (const p of s.ps) {
        if (p.fake) { p.cd = Math.max(0, p.cd - dt); p.sabCd = Math.max(0, p.sabCd - dt); } const ox = p.px;
        if (p.bot) quack.brain(s, p, dt);
        else if (p.m && p.m[2] === p.ep) { const dx = p.m[0] - p.px, dy = p.m[1] - p.py, d = hyp(dx, dy), v = SPEED * (p.hk ? 1.5 : p.dead ? 1.35 : 1) * 1.6 * dt; if (d > 420) put(p, p.px, p.py); else if (d > .5) { const k = Math.min(1, v / d); p.px += dx * k; p.py += dy * k; } p.mv = d > 3 ? 1 : 0; if (Math.abs(dx) > 1) p.dir = dx > 0 ? 1 : -1; }
        if (p.bot && Math.abs(p.px - ox) > .3) p.dir = p.px > ox ? 1 : -1;
      }
    },
    /* ---------- computer players ---------- */
    brain(s, p, dt) {
      if (p.chute >= 0) { if ((p.stay -= dt) <= 0) { const L = Q.CHUTES.map((h, i) => [h, i]).filter(([h, i]) => h.g === Q.CHUTES[p.chute].g && i !== p.chute), [h, i] = pick(L); p.chute = i; put(p, h.x, h.y); if (!alive(s).some(q => !q.fake && spots(s, q, h.x, h.y)) || Math.random() < .2) quack.act(s, p, 'chute'); p.stay = .8; } return; }
      if (!p.dead && (p.think -= dt) <= 0) {
        p.think = .17; const V = alive(s).filter(q => q !== p && q.chute < 0 && spots(s, p, q.px, q.py)), r = here(p)?.t || ''; for (const q of V) p.seen[q.i] = { t: s.t, r };
        if (!p.fake) {
          const b = s.bodies.find(v => spots(s, p, v.x, v.y)); if (b) { p.stay = 0; if (!p.found) { p.found = s.t + rnd(.4, 1.3); for (const i in p.seen) if (s.t - p.seen[i].t < 6 && !s.ps[i].dead) p.sus[i] += 1; } p.goal = { k: 'body', x: b.x, y: b.y }; if (p.path === null || p.path.to !== b) { p.path = Q.route(p.px, p.py, b.x, b.y); p.path.to = b; } if (s.t > p.found && hyp(p.px - b.x, p.py - b.y) < 170) { p.found = 0; quack.meet(s, p, b); } return; } p.found = 0;
          if (p.saw && !s.ps[p.saw[1]].dead && p.goal?.k !== 'bell' && p.bell) { p.goal = { k: 'bell', x: Q.BELL[0], y: Q.BELL[1] }; p.path = null; }
          if (s.sab && p.goal?.k !== 'fix' && p.goal?.k !== 'bell') { const F = Q.FIX[s.sab.k], L = alive(s).filter(q => q.bot && !q.fake).sort((a, z) => hyp(a.px - F[1], a.py - F[2]) - hyp(z.px - F[1], z.py - F[2])); if (L.indexOf(p) < (s.sab.k === 'cold' ? 2 : 1)) { p.goal = { k: 'fix', x: F[1], y: F[2], w: rnd(2, 4) }; p.path = null; p.stay = rnd(.8, 2.4); } }
        } else {
          const prey = V.filter(q => !q.fake), alone = q => !prey.some(o => o !== q && (dist(o, q) < 330 || dist(o, p) < 300)) && (s.cam.st < 2 || here(q)?.k !== s.cam.r);
          if (p.cd <= 0 && !s.sab?.t) { const v = prey.filter(alone).sort((a, z) => dist(p, a) - dist(p, z))[0]; if (v) { if (dist(p, v) < 66) { quack.ko(s, p, v); const h = Q.CHUTES.findIndex(h => hyp(p.px - h.x, p.py - h.y) < 280 && Q.sees(p.px, p.py, h.x, h.y)); p.goal = h >= 0 && Math.random() < .6 ? { k: 'flee', x: Q.CHUTES[h].x, y: Q.CHUTES[h].y, h } : (() => { const j = pick(KEYS.map(k => Q.JOBS[k]).filter(j => hyp(j[1] - p.px, j[2] - p.py) > 500)); return { k: 'job', x: j[1], y: j[2], w: rnd(3, 5) }; })(); p.path = null; return; } p.goal = { k: 'hunt', x: v.px, y: v.py }; p.path = Q.route(p.px, p.py, v.px, v.py); } else if (p.goal?.k === 'hunt' && !p.path?.length) p.goal = null; }
          if (!s.sab && p.sabCd <= 0 && Math.random() < .008) quack.act(s, p, Math.random() < .65 ? 'dark' : 'cold');
          if (prey.length === 0 && Math.random() < .015) { const b = s.bodies.find(v => hyp(p.px - v.x, p.py - v.y) < 160 && s.t > 0); if (b && Math.random() < .25) return quack.meet(s, p, b); }
        }
      }
      if (!p.goal) { const L = p.jobs.filter(j => !j[1]), D = k => hyp(Q.JOBS[k][1] - p.px, Q.JOBS[k][2] - p.py) * rnd(.6, 1.5); let k; if (p.fake && p.cd < 5) { const v = pick(alive(s).filter(q => !q.fake)); k = v ? KEYS.map(k => [k, hyp(Q.JOBS[k][1] - v.px, Q.JOBS[k][2] - v.py)]).sort((a, z) => a[1] - z[1])[0][0] : pick(KEYS); } else if (p.fake || !L.length) k = pick(KEYS); else k = L.map(j => [j[0], D(j[0])]).sort((a, z) => a[1] - z[1])[0][0]; p.goal = { k: 'job', j: k, x: Q.JOBS[k][1], y: Q.JOBS[k][2], w: rnd(8, 14) * (p.fake ? .5 : 1) * [1.35, 1, .85, .7][s.cpu] }; p.path = null; }
      if (p.goal !== p.was0) { p.was0 = p.goal; p.busy = 0; } if (p.stay > 0) { p.stay -= dt; p.mv = 0; if (p.stay > 0) return; if (p.busy) { p.busy = 0; const g = p.goal; if (!g) return; if (g.k === 'job') { if (g.j && !p.fake) { p.last = [here(p)?.t, Q.JOBS[g.j][4]]; quack.act(s, p, 'done:' + g.j); } p.goal = null; } else if (g.k === 'fix') { quack.act(s, p, 'fix'); p.goal = null; } else if (g.k === 'bell') { if (s.bellT > 0 || s.sab?.k === 'cold') { p.stay = 1; p.busy = 1; } else { quack.act(s, p, 'bell'); p.goal = null; } } else if (g.k === 'flee') { quack.act(s, p, 'chute'); p.stay = rnd(1, 3); p.goal = null; } return; } }
      const g = p.goal; if (!g) return; if (!p.path) p.path = Q.route(p.px, p.py, g.x, g.y); const a = p.path[0];
      if (!a) { p.mv = 0; if (hyp(p.px - g.x, p.py - g.y) < 60) { p.busy = 1; p.stay = g.w || .3; } else { p.goal = null; p.stay = .4; p.busy = 0; } return; }
      const v = SPEED * (p.dead ? 1.2 : [.8, .9, .94, 1][s.cpu]) * dt, dx = a[0] - p.px, dy = a[1] - p.py, d = hyp(dx, dy); p.mv = 1; if (d <= v) { p.px = a[0]; p.py = a[1]; p.path.shift(); } else { p.px += dx / d * v; p.py += dy / d * v; }
    },
    /* ---------- what the phones are told ---------- */
    // Where everyone is: x, y and some flags. Many times a second while they walk around, by the quick lane (net.js).
    at: p => [Math.round(p.px), Math.round(p.py), (p.dead ? 1 : 0) | (p.chute >= 0 ? 2 : 0) | (p.known ? 4 : 0) | (p.dir < 0 ? 8 : 0) | (p.mv ? 16 : 0) | (p.home ? 32 : 0)], spots: s => s.ph === 'roam' && s.ps.flatMap(quack.at),
    pub: s => ({ id: s.id, h: s.ph, t: Math.max(0, Math.ceil(s.pt)), n: s.ps.map(p => [p.who, p.ci]), q: s.ps.map(quack.at), b: s.bodies.map(v => [v.i, Math.round(v.x), Math.round(v.y)]), s: s.sab ? [s.sab.k, Math.ceil(s.sab.t)] : 0, c: s.cam.st ? [s.cam.r, s.cam.st] : 0, d: s.done, D: s.need, bt: Math.ceil(s.bellT), m: s.mt ? { by: s.mt.by, v: s.mt.v, r: s.mt.r, say: s.mt.say, vd: s.ps.map(p => p.vote === null ? 0 : 1), res: s.mt.res, ok: s.ta > 2 ? 1 : 0 } : 0, w: s.win || 0, fk: s.ph === 'fin' || s.ph === 'out' && s.mt?.res.out >= 0 ? s.ps.filter(p => p.fake && (s.ph === 'fin' || p.home)).map(p => p.i) : 0 }),
    own: (p, s) => ({ i: p.i, f: p.fake ? 1 : 0, ep: p.ep, x: Math.round(p.sx), y: Math.round(p.sy), cd: Math.ceil(p.cd), sc: Math.ceil(p.sabCd), bl: p.bell, a: p.dead ? 0 : 1, ch: p.chute, j: p.jobs, v: p.vote, mt: p.fake ? s.ps.filter(q => q.fake && q !== p).map(q => q.i) : 0 }),
    stat: (p, s) => s.ph === 'talk' ? 'Talk it out, then vote' : p.dead ? 'You\u2019re out, but still helping' : 'On duty at UST', hud: () => '', ready: () => 1, buy() {},
    rank: s => [...s.ps].sort((a, b) => b.score - a.score || b.fake - a.fake || a.dead - b.dead), done: s => !!s.over, place: p => p.score ? 1 : 2, champs: s => s.ps.filter(p => p.score), end: p => p.score ? 'You win!' : 'You lose',
    title: s => s.win === 'quack' ? (s.ps.filter(p => p.fake).length > 1 ? 'The Quacks win' : `${s.ps.find(p => p.fake).who} was the Quack, and wins`) : 'The students win', res: p => p.fake ? 'The Quack' : 'Student',
    /* ---------- the big screen ---------- */
    draw(c, s) { if (s.ph === 'fin' || s.mt && s.ph !== 'roam') return s.ph === 'fin' ? quack.drawFin(c, s) : quack.drawMeet(c, s); quack.drawMap(c, s); },
    night(c, f = '#0a1430', a = .5) { c.globalAlpha = a; c.fillStyle = f; c.fillRect(0, 0, W, H); c.globalAlpha = 1; },
    // The campus in the dark is made once for each size, and once more for when the lights are out. It lands dot for dot on the screen.
    still(c, dark) {
      const m = c.getTransform() || { a: 1, e: 0, f: 0 }, w = Math.round(W * m.a); if (dim.w !== w) dim = { w };
      if (!dim[dark]) { const cv = dim[dark] = document.createElement('canvas'); cv.width = w; cv.height = Math.round(w * H / W); const g = cv.getContext('2d', { alpha: false }); g.scale(w / W, w / W); g.drawImage(map(), 0, 0, W, H); quack.night(g, dark ? '#050914' : '#0a1430', dark ? .8 : .46); }
      c.save(); c.setTransform(1, 0, 0, 1, m.e, m.f); c.drawImage(dim[dark], 0, 0); c.restore();
    },
    drawMap(c, s) {
      const k = W / Q.W; quack.still(c, s.sab?.k === 'dark' ? 1 : 0); c.save(); c.scale(k, k); const spot = (r, f) => { c.save(); Q.poly(c, [[r.x + r.cut[0], r.y - 46], [r.x + r.w - r.cut[1], r.y - 46], [r.x + r.w, r.y + r.cut[1] - 46], [r.x + r.w, r.y + r.h - r.cut[2]], [r.x + r.w - r.cut[2], r.y + r.h], [r.x + r.cut[3], r.y + r.h], [r.x, r.y + r.h - r.cut[3]], [r.x, r.y + r.cut[0] - 46]]); if (f) { c.clip(); c.drawImage(map(), 0, 0, Q.W, Q.H); f(); } else { c.strokeStyle = SUN; c.lineWidth = 12; c.setLineDash([26, 20]); c.stroke(); } c.restore(); };
      const people = (r, big) => { for (const b of s.bodies) if (!r || Q.roomAt(b.x, b.y) === r) Q.student(c, b.x, b.y + 14, .8 * big, s.ps[b.i].ci, { out: 1 }); for (const p of [...s.ps].sort((a, b) => a.py - b.py)) if (!p.dead && p.chute < 0 && (!r || here(p) === r)) { Q.student(c, p.px, p.py + 16, .8 * big, p.ci, { dir: p.dir, step: p.mv ? Math.sin(s.t * 14 + p.i) : 0 }); } };
      if (!s.live) people(null, 1.15); else if (s.cam.st) { const r = Q.room(s.cam.r); if (s.cam.st === 1) { if (Math.sin(s.t * 9) > -.3) spot(r); } else { spot(r, () => people(r, 1.15)); spot(r); } }
      if (s.sab) { const F = Q.FIX[s.sab.k], u = 1 + Math.sin(s.t * 7) * .12; c.strokeStyle = '#ff4d4d'; c.lineWidth = 12; c.beginPath(); c.arc(F[1], F[2] - 60, 74 * u, 0, TAU); c.stroke(); }
      c.restore(); if (!s.live) return;
      if (s.cam.st) { const r = Q.room(s.cam.r), t = s.cam.st === 1 ? 'Camera starting: ' + r.n : 'Live camera: ' + r.n; rr(c, W / 2 - 250, H - 62, 500, 50, 25, INK); if (s.cam.st === 2) { c.fillStyle = '#ff4d4d'; c.beginPath(); c.arc(W / 2 - 218, H - 37, 9, 0, TAU); c.fill(); } label(c, t, W / 2, H - 36, 26, '#fff', null); }
      if (s.ph !== 'role') { rr(c, 480, 8, 640, 46, 23, INK); rr(c, 488, 16, Math.max(30, 624 * s.done / s.need), 30, 15, '#2fb457'); label(c, 'Rounds done', W / 2, 32, 24, '#fff', null); }
      if (s.sab) { const cold = s.sab.k === 'cold'; rr(c, 330, 66, 940, 64, 32, Math.sin(s.t * 7) > 0 ? '#e23b30' : '#a92727'); label(c, cold ? `The vaccine fridge is failing! Fix it at the gym: ${Math.ceil(s.sab.t)}` : 'The lights are out! Fix the fuses in the power room.', W / 2, 99, 32, '#fff', null); }
      if (s.ph === 'role' && s.t > .7) { quack.night(c, '#0a1430', .72); label(c, 'Cover your phone!', W / 2, 250, 92, SUN); label(c, 'It is showing your secret role.', W / 2, 340, 46); const n = s.ps.filter(p => p.fake).length; label(c, n > 1 ? `${n} of you are Quacks.` : 'One of you is the Quack.', W / 2, 410, 46); s.ps.forEach((p, i) => { const x = W / 2 + (i - (s.ps.length - 1) / 2) * 165; Q.student(c, x, 690, 1.5, p.ci, { dir: x < W / 2 ? 1 : -1 }); label(c, p.who, x, 730, 26); }); label(c, 'Fan-made game, not made by the university', W / 2, H - 28, 20, '#ffffffc0', null); }
    },
    drawMeet(c, s) {
      const m = s.mt, by = s.ps[m.by]; c.fillStyle = '#1f3f63'; c.fillRect(0, 0, W, H); quack.facade(c, .55); quack.night(c, '#0a1430', .35);
      if (s.ph === 'call') { const u = Math.min(1, (3 - s.pt) * 4), b = m.v >= 0; c.save(); c.translate(W / 2, H / 2); c.scale(1, u); rr(c, -W, -190, W * 2, 380, 0, b ? '#d8342b' : '#ffc917'); c.restore(); if (u < 1) return; label(c, b ? 'Student down!' : 'Emergency meeting!', W / 2, H / 2 - 128, 96); if (b) { Q.student(c, W / 2, H / 2 + 66, 1.35, s.ps[m.v].ci, { out: 1 }); label(c, `${by.who} found ${s.ps[m.v].who} in ${m.r}.`, W / 2, H / 2 + 135, 42); } else { Q.student(c, W / 2, H / 2 + 92, 1.35, by.ci, {}); label(c, `${by.who} rang the bell.`, W / 2, H / 2 + 140, 42); } return; }
      if (s.ph === 'out') { const o = m.res.out, p = s.ps[o]; if (!p) { label(c, m.res.tie ? 'It\u2019s a tie. Nobody goes home.' : 'Nobody was sent home.', W / 2, H / 2, 72); return; } const t = 5 - s.pt, u = Math.min(1, t / 2.6), v = clamp((t - 2.6) / 1.2, 0, 1); /* off through the Arch of the Centuries */ c.fillStyle = '#39424f'; c.fillRect(0, 660, W, 240); Q.arch(c, 1080, 720, 2.45); c.globalAlpha = 1 - v; Q.student(c, 180 + u * 900, 800 - v * 90, 2 - v * .7, p.ci, { dir: 1, step: Math.sin(t * 9) }); c.globalAlpha = 1; label(c, `${p.who} was sent home.`, W / 2, 130, 72); if (t > 1.6) label(c, p.fake ? `${p.who} was ${s.ps.filter(q => q.fake).length > 1 ? 'a' : 'the'} Quack!` : `${p.who} was a real student.`, W / 2, 220, 56, p.fake ? '#8dff9f' : '#ff9d8f'); return; }
      const n = s.ps.length, cols = Math.min(4, Math.ceil(n / 2)), cw = 372, ch = 290, x0 = W / 2 - cols * cw / 2; label(c, s.ph === 'tally' ? 'The votes are in' : m.v >= 0 ? `Who knocked out ${s.ps[m.v].who}?` : 'Who is the Quack?', W / 2, 66, 62);
      label(c, s.ph === 'tally' ? `Skipped: ${m.res.skip}` : 'Talk it out loud, then vote on your phone', W / 2, 128, 32, SUN); if (s.ph === 'talk') { rr(c, W - 190, 26, 160, 78, 39, s.pt < 11 ? '#e23b30' : INK); label(c, String(Math.ceil(s.pt)), W - 110, 66, 50, '#fff', null); }
      s.ps.forEach((p, i) => { const x = x0 + (i % cols) * cw + 10, y = 178 + (i / cols | 0) * (ch + 64) + 50, w = cw - 20, dead = p.dead, said = m.say.find(z => z[0] === i); rr(c, x, y, w, ch - 50, 26, dead ? '#5a6775' : '#fff8ee'); c.save(); if (dead) c.globalAlpha = .55; dead ? Q.student(c, x + 84, y + 158, .95, p.ci, { out: 1 }) : Q.student(c, x + 80, y + 206, 1.75, p.ci, { dir: 1 }); c.restore(); c.textAlign = 'left'; c.textBaseline = 'middle'; c.font = '38px "Lilita One",Figtree,sans-serif'; c.fillStyle = dead ? '#dfe5ea' : INK; c.fillText(p.who, x + 158, y + 62, w - 170); c.font = '700 23px Figtree,sans-serif'; c.fillText(dead ? p.home ? 'Sent home' : 'Knocked out' : s.ph === 'tally' ? '' : p.vote === null ? 'Thinking\u2026' : 'Voted', x + 158, y + 104);
        if (!dead && s.ph === 'talk' && p.vote !== null) { c.strokeStyle = '#2fb457'; c.lineWidth = 11; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(x + 162, y + 156); c.lineTo(x + 180, y + 174); c.lineTo(x + 214, y + 134); c.stroke(); } if (s.ph === 'tally' && m.res.c[i]) label(c, m.res.c[i] + (m.res.c[i] === 1 ? ' vote' : ' votes'), x + 240, y + 160, 44, '#e23b30', '#fff');
        if (said && !dead && s.ph === 'talk') { c.font = '700 23px Figtree,sans-serif'; const L = wrap(c, said[1], w - 40), bh = 20 + L.length * 27; rr(c, x + 4, y - bh + 12, w - 8, bh, 16, INK); c.fillStyle = INK; c.beginPath(); c.moveTo(x + 86, y + 8); c.lineTo(x + 114, y + 8); c.lineTo(x + 98, y + 30); c.fill(); c.fillStyle = '#fff'; c.textAlign = 'center'; L.forEach((t, j) => c.fillText(t, x + w / 2, y - bh + 36 + j * 27)); } });
    },
    drawFin(c, s) { const q = s.win === 'quack'; c.fillStyle = q ? '#3a1730' : '#1f5a7a'; c.fillRect(0, 0, W, H); quack.facade(c, .7); quack.night(c, q ? '#3a0a24' : '#0a1430', .3); const L = s.ps.filter(p => p.score), F = s.ps.filter(p => p.fake); label(c, q ? (F.length > 1 ? 'The Quacks win!' : 'The Quack wins!') : 'The students win!', W / 2, 130, 110, SUN); label(c, `${F.map(p => p.who).join(' and ')} ${F.length > 1 ? 'were the Quacks' : 'was the Quack'}.`, W / 2, 230, 46); L.forEach((p, i) => { const x = W / 2 + (i - (L.length - 1) / 2) * Math.min(210, 1400 / L.length); Q.student(c, x, 760 - Math.abs(Math.sin(s.t * 5 + i)) * (calm ? 0 : 34), 2.1, p.ci, { dir: x < W / 2 ? 1 : -1 }); label(c, p.who, x, 800, 32); }); },
    // The Main Building at night, clock tower and all
    facade(c, a = 1) {
      c.save(); c.globalAlpha = a; const y = 660, f = '#d9c79a', d = '#b7a473', b = (x, y, w, h, q) => { c.fillStyle = q; c.fillRect(x, y, w, h); }; b(0, y, W, H - y, '#2c5a3f'); b(170, 330, 1260, 330, f); b(170, 330, 1260, 16, d); b(170, 432, 1260, 8, d); b(170, 540, 1260, 8, d); for (let j = 0; j < 3; j++) for (let i = 0; i < 24; i++) if (i < 10 || i > 13) b(192 + i * 51.5, 358 + j * 104, 27, 52, (i * 7 + j * 5) % 3 ? '#ffe9a0' : '#5c6f86'); b(690, 230, 220, 430, f); b(690, 230, 220, 14, d); b(724, 110, 152, 124, f); b(724, 110, 152, 10, d); c.fillStyle = '#fff'; c.beginPath(); c.arc(800, 174, 38, 0, TAU); c.fill(); c.strokeStyle = '#4a4030'; c.lineWidth = 7; c.stroke(); c.beginPath(); c.moveTo(800, 148); c.lineTo(800, 174); c.lineTo(818, 184); c.stroke(); c.fillStyle = d; c.beginPath(); c.moveTo(736, 110); c.lineTo(800, 60); c.lineTo(864, 110); c.fill(); b(796, 22, 8, 44, '#f3e8c9'); b(784, 34, 32, 7, '#f3e8c9'); for (let i = 0; i < 3; i++) { c.fillStyle = '#4a4030'; c.beginPath(); c.roundRect(712 + i * 62, 560, 48, 100, [24, 24, 0, 0]); c.fill(); b(716 + i * 62, 270, 44, 90, '#ffe9a0'); b(716 + i * 62, 400, 44, 90, '#ffe9a0'); } c.restore();
    }
  };
  const wrap = (c, t, w) => { const L = ['']; for (const q of t.split(' ')) { const n = L.at(-1) ? L.at(-1) + ' ' + q : q; if (c.measureText(n).width > w && L.at(-1)) L.push(q); else L[L.length - 1] = n; } return L; };
  return { quack };
};
if (typeof module === 'object') module.exports = Quack;
