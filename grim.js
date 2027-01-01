// Grim Rounds: a quiz of 1,000 questions from second-year medicine, hosted by Dr. Grim. Wrong or late answers end in one of the traps (doom.js).
// The questions are in grimq.js, their pictures in grimpics.js and the phone's side in grimpad.js. Here are the rules and the big screen.
(globalThis.MV ||= {}).grim = 5;
const Grim = ({ W, H, TAU, rnd, clamp, COL, buddy, label, rr, say, mem, LS, font, calm, host, code, asleep, touch = () => false, L = null, cpu = () => 1, setCpu = () => {}, many = () => 0, setMany = () => {}, D, Pics, Q }) => {
  const { sin, cos, abs, min, max, floor, ceil, PI } = Math, INK = '#1d1a16', SUN = '#ffc917', CREAM = '#fffdf8', RED = '#e5342b', GREEN = '#2fb457', KEY = 'ca-grim', { at, mix, eo, io, ei, sp, hop } = D.ease;
  const BOX = [['#d63b40', '#fff'], ['#1f66d6', '#fff'], ['#f5a70a', INK], ['#1f8f4c', '#fff']], ABC = 'ABCD', any = L => L[Math.random() * L.length | 0], mixed = L => { L = [...L]; for (let i = L.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [L[i], L[j]] = [L[j], L[i]]; } return L; };
  const EXAMS = [['Everything', [0, 1, 2, 3]], ['GIHO', [0, 1]], ['ID-Rheuma', [2, 3]], ['Missed ones', null], ['GI', [0]], ['Hema-Onco', [1]], ['ID', [2]], ['Rheuma', [3]]], TIMES = [['Chill', 1.5, 'about 25 s'], ['Exam', 1, 'about 17 s'], ['Toxic', .65, 'about 11 s']], SIZES = [['10', 10], ['20', 20], ['Until you die', 0]], CPU = [['None'], ...Games.grim.LEVELS.map(n => [n])];
  // Computer players: how often they are right, and when they answer (in parts of the time)
  const KNOWS = [[.2, .45], [.42, .84], [.68, .9], [.9, .99]], WHEN = [[.45, .95], [.25, .8], [.16, .5], [.07, .28]];

  // What this computer remembers: the last choices, which questions have been asked and which were missed
  let counts = {}; const RANKS = Games.grim.RANKS, box = { x: 0, t: 1, n: 0, m: [], b: 0, r: 0, d: [] }, seen = new Uint8Array(125), was = i => seen[i >> 3] >> (i & 7) & 1, mark = (i, v) => { counts = {}; if (v) seen[i >> 3] |= 1 << (i & 7); else seen[i >> 3] &= ~(1 << (i & 7)); };
  try { const o = JSON.parse(mem.get(LS, KEY)); if (o && o.q === Q.tag) { const n = (v, k) => Number.isInteger(v) && v >= 0 && v < k ? v : 0; box.x = n(o.x, 8); box.t = n(o.t, 3); box.n = n(o.n, 3); box.b = n(o.b, 1e4); box.r = n(o.r, 1e7); box.d = [...new Set(Array.isArray(o.d) ? o.d : [])].filter(k => typeof k === 'string' && Object.hasOwn(D.traps, k)); box.m = [...new Set(Array.isArray(o.m) ? o.m : [])].filter(i => Number.isInteger(i) && Q.list[i]).slice(-300); const s = atob(String(o.s || '')); for (let i = 0; i < 125; i++) seen[i] = s.charCodeAt(i) || 0; } } catch {}
  const rankOf = n => RANKS.reduce((r, q, i) => n >= q[1] ? i : r, 0);
  const save = () => { counts = {}; mem.set(LS, KEY, JSON.stringify({ q: Q.tag, ...box, s: btoa(String.fromCharCode(...seen)) })); };
  const pool = x => x === 3 ? box.m : Q.list.filter(q => EXAMS[x][1].includes(q.s)).map(q => q.id), count = x => counts[x] ||= (L => [x === 3 ? 0 : L.reduce((n, i) => n + was(i), 0), L.length])(pool(x));

  const SAY = {
    hello: ['Good morning, doctors. Half of you won’t finish this round.', 'Welcome to grand rounds. Please sign the waiver.', 'I am Dr. Grim. I have never lost a patient. I know exactly where they are.', 'Brains on. Wills updated. Let us begin.', 'The shark has been NPO since midnight.'],
    ask: ['Take your time. I have eternity.', 'This was in the lecture. You were asleep.', 'Easy one. Famous last words.', 'Hint: it is one of the four.', 'Think, then tap. In that order.', 'A first year got this right. Once.', 'Be wrong with confidence.', 'I already dug the holes.', 'This one is high yield. For me.', 'Read it all. Then panic.', 'Your consultant is watching. It is me.', 'I skipped lunch for this.', 'No pressure. Just your life.', 'Your group mates are not sure either.', 'My scythe says you know this.', 'Coffee is not an answer.', 'If in doubt, blame the intern.', 'I have your chart. It is short.'],
    pic: ['Look closely. It is looking at you.', 'A picture! Even I can read this one.', 'Drawn by an intern. At 3 AM.', 'Please describe the lesion. Or join it.'],
    none: ['Everyone lived? How disappointing.', 'Fine. I will eat lunch alone.', 'You studied. I feel betrayed.', 'No deaths. My numbers are ruined.', 'I cancelled the funeral. Happy now?', 'Nobody? I sharpened it for nothing.'],
    all: ['Mass casualty. My favorite.', 'All of you? Save some for later.', 'I need a bigger morgue.', 'The class average is now zero.', 'Not one of you. Beautiful.'],
    late: ['Silence is also a wrong answer.', 'Too slow. The patient aged ten years.', 'Time is tissue. Yours.', 'You forgot to answer. I did not forget you.'],
    fire: ['{n} is on fire. Someone page Burns.', 'Stop studying so hard, {n}.', '{n} is making me look bad.', 'I don’t like you, {n}.'],
    back: ['{n} is back? I just did the paperwork.', 'Return of spontaneous {n}.', 'Fine, {n}. One more life.'],
    ghost: ['{n} is a ghost now. Free parking, though.', '{n} has left the body.', '{n} is haunting the call room.'],
    blue: ['Code blue! Half the time, double points.', 'Code blue! Run, don’t think.'], last: ['Last three. Double points, double funerals.'],
    why: ['Write that down.', 'This will be on the exam. And your tombstone.', 'Now you know. Too late for some.', 'Say it three times before bed.', 'Remember this. I will ask again.', 'Your senior would be proud. Briefly.'],
    end: ['Rounds are over. The survivors may go home.', 'I have seen worse. Not often.', 'Please collect your belongings and your limbs.', 'See you all again. I always do.']
  };
  const talk = (s, k, p, wait = 0) => { let L = SAY[k] || [k]; const f = L.filter(l => !s.told.includes(l)); if (f.length) L = f; const l = any(L); s.told.push(l); if (s.told.length > 40) s.told.shift(); s.line = l.replace('{n}', p?.nm || ''); s.lineAt = s.X + wait; };

  /* ---------- the rules ---------- */
  // guest: came in while a question was on. They may answer it, but it can't hurt them, and nobody waits for them
  const human = p => !p.bot, folks = s => s.ps.filter(human), regulars = s => { const F = folks(s), L = F.filter(p => !p.guest); return L.length ? L : F; }, alive = p => !p.gh, T = s => max(0, s.X - s.at), to = (s, ph) => { s.ph = ph; s.at = s.X; for (const p of s.ps) p.nx = 0; };
  const fresh = (p, s) => { p.hp = 3; p.gh = p.rev = p.streak = p.best = p.right = p.asked = p.died = p.score = p.nx = p.gain = 0; p.ask = 1; p.ans = null; p.cut = null; p.ok = -1; p.pick = null; p.tm = 0; p.miss = []; p.how = []; p.skill = rnd(...KNOWS[s.cpu]); p.bt = 0; };
  const limit = (s, q) => (8 + (q.q.length + q.a.join('').length) / 24 + (q.pic ? 3 : 0)) * TIMES[s.ti][1] * (s.blue ? .6 : 1), twice = s => s.blue || s.N && s.n > s.N - 3 && s.N > 5 ? 2 : 1;
  function deal(s) {
    let L = pool(s.ex).filter(i => !s.used.has(i)); if (!L.length) { s.used.clear(); L = [...pool(s.ex)]; } if (!L.length) L = Q.list.map(q => q.id);
    if (s.ex !== 3) { const again = L.filter(i => box.m.includes(i)); let f = L.filter(i => !was(i)); if (!f.length) { for (const i of L) mark(i, 0); f = L; } L = again.length && Math.random() < .14 ? again : f; }
    const o = L.filter(i => Q.list[i].t !== s.q?.t); if (o.length) L = o; const w = L.filter(i => Q.list[i].s !== s.q?.s); if (w.length && Math.random() < .5) L = w; return Q.list[any(L)];
  }
  // The next question is picked a little early, so that it can be drawn while not much else happens
  function draft(s) { const n = s.n + 1, q = deal(s), o = mixed([0, 1, 2, 3]); return { ...q, o, n, r: o.indexOf(0), a: o.map(i => q.a[i]), blue: (!s.N || n < s.N - 2) && n > 3 && n - s.lastBlue > 4 && Math.random() < .28 }; }
  function ask(s) {
    const q = s.q = s.soon || draft(s); s.soon = null; s.n = q.n; s.used.add(q.id); s.blue = q.blue; if (s.blue) s.lastBlue = s.n; s.T = limit(s, s.q); s.end = 0; s.beep = 0; s.dead = []; s.back = []; s.quick = null; s.picker = null;
    for (const p of s.ps) { p.guest = 0; p.ans = null; p.cut = null; p.ok = -1; p.gain = 0; p.pts = 0; p.pick = null; p.tm = 0; p.bt = s.T * rnd(...WHEN[s.cpu]); }
    to(s, 'ask'); if (s.blue) { talk(s, 'blue'); say(s, 'siren'); } else if (s.N > 5 && s.n === s.N - 2) { talk(s, 'last'); say(s, 'bell3'); } else { talk(s, q.pic && Math.random() < .6 ? 'pic' : 'ask', null, .8); say(s, 'card'); }
  }
  // Without computer players nobody answers for someone who left
  const gone = (s, p) => s.none && p.bot && p.pid;
  const choose = (s, p) => { if (p.ans !== null) return; p.guest = 0; p.ans = Math.random() < p.skill ? s.q.r : any([0, 1, 2, 3].filter(i => i !== s.q.r)); };
  function judge(s) {
    const q = s.q; let first = null; s.dead = [];
    for (const p of s.ps) {
      if (gone(s, p) && p.ans === null) p.guest = 1; else if (p.bot && p.ans === null) { choose(s, p); p.tm = max(p.bt, T(s)); } if (p.hk) p.ans = q.r; if (p.guest && p.ans === null) continue; p.ok = p.ans === q.r ? 1 : 0; if (!p.ok) { if (!p.gh) s.dead.push(p); } else if (!first || p.tm < first.tm) first = p;
    }
    s.quick = first && { nm: first.nm, tm: first.tm }; s.picker = folks(s).filter(p => p.ok > 0).sort((a, b) => a.tm - b.tm)[0] || null; s.stop = min(T(s), s.T); to(s, 'reveal'); s.rung = 0; say(s, 'roll');
  }
  // Points, streaks and hearts: only when the right answer is on the screen, or they would give it away
  function tally(s) {
    const q = s.q, x2 = twice(s); s.late = 0;
    for (const p of s.ps) {
      if (p.ok < 0) continue; p.asked++;
      if (p.ok) {
        p.right++; p.streak++; p.best = max(p.best, p.streak); p.pts = Math.round((100 + 100 * clamp(1 - p.tm / s.T, 0, 1) + min(50, 10 * (p.streak - 1))) * x2 * (p.gh ? .5 : 1) / 5) * 5; p.score += p.pts;
        if (p.gh) { if (s.N && ++p.rev >= 2) { p.gh = 0; p.hp = 1; p.gain = 'back'; s.back.push(p); } } else if (p.streak % 5 === 0) { if (p.hp < 3) { p.hp++; p.gain = 'heart'; } else { p.ask++; p.gain = 'senior'; } }
      } else { if (p.ans === null) s.late++; p.streak = 0; p.rev = 0; if (human(p)) { p.miss.push(q.id); if (!s.missed.has(q.id)) s.missed.set(q.id, 0); s.missed.set(q.id, s.missed.get(q.id) + 1); } }
    }
    const F = folks(s).filter(p => p.ok >= 0); if (F.length) { mark(q.id, 1); const bad = F.some(p => !p.ok), me = F.find(p => p.pid === 'kb'); if (me?.ok > 0) { const r = rankOf(box.r); box.r++; if (rankOf(box.r) > r) s.up = RANKS[rankOf(box.r)][0]; } box.m = box.m.filter(i => i !== q.id); if (bad) box.m = [...box.m, q.id].slice(-300); save(); } const tp = s.topic[q.t] ||= [0, 0]; for (const p of F) { tp[1]++; tp[0] += p.ok; }
  }
  // The next trap: the razor and the shark first, then all the others in any order, before one comes twice
  const refill = s => { while (s.traps.length < 4) { const L = mixed(Object.keys(D.traps).filter(k => !s.traps.includes(k))); s.traps.push(...L); } };
  function doom(s) { const d = D.traps[s.trap]; s.dur = D.time(d, s.dead.length); s.cues = D.plan(d, s.dead.length); s.jolts = D.jolts(d, s.dead.length).sort((a, b) => a[0] - b[0]); s.ci = s.ji = 0; s.tod = new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }); s.cause = any(d.why); s.stamped = 0; for (const p of s.dead) { if (p.pid === 'kb' && !p.bot && !box.d.includes(s.trap)) { box.d.push(s.trap); save(); } p.died++; p.how.push(s.trap); s.kill[s.trap] = (s.kill[s.trap] || 0) + 1; } to(s, 'doom'); talk(s, any(d.say)); say(s, 'curtain'); }
  function hurt(s) { for (const p of s.dead) if (!p.hurt && !p.guest) { p.hurt = 1; p.hp = max(0, p.hp - 1); if (!p.hp) { p.gh = 1; p.rev = 0; s.newG = p; } } }
  const over = s => { const F = folks(s), L = F.filter(alive); if (s.N) return s.n >= s.N; return !L.length || F.length > 1 && s.ps.filter(alive).length < 2; };
  function why(s) {
    hurt(s); for (const p of s.ps) p.hurt = 0; if (s.dead.length) { s.traps.shift(); refill(s); s.trap = s.traps[0]; } to(s, 'why'); s.fin = over(s); const solo = folks(s).length < 2; s.dur = solo ? 16 : 4.6 + (s.q.why.length + s.q.a[s.q.r].length) / 21; if (!folks(s).length) s.dur = 5;
    if (!s.ps.includes(s.picker)) s.picker = null; if (s.picker && !s.fin) s.picker.pick = s.traps.slice(0, 3); const f = s.ps.find(p => p.streak >= 3 && p.ok > 0 && human(p)) || s.ps.find(p => p.streak >= 4 && p.ok > 0), g = s.newG; s.newG = null;
    if (s.back.length) talk(s, 'back', s.back[0]); else if (g) talk(s, 'ghost', g); else if (!s.dead.length) talk(s, 'none'); else if (s.late && Math.random() < .7) talk(s, 'late'); else if (s.dead.length === s.ps.length && s.ps.length > 1) talk(s, 'all'); else if (f && Math.random() < .6) talk(s, 'fire', f); else talk(s, 'why');
    say(s, s.back.length ? 'revive' : s.dead.length ? 'page' : 'sulk');
  }
  function wrap(s) { to(s, 'final'); s.rk = order(s); talk(s, 'end', null, .6); s.newBest = 0; if (!s.N && s.ex !== 3) { const n = max(0, ...folks(s).map(p => p.right)); if (n > box.b) { s.newBest = box.b > 0; box.b = n; save(); } } say(s, 'tada'); }
  const order = s => [...s.ps].sort((a, b) => (s.N ? 0 : (b.gh ? 0 : 1) - (a.gh ? 0 : 1)) || b.score - a.score || b.right - a.right);
  // Everyone who plays has tapped Next
  const ready = s => { const F = regulars(s); return F.length > 0 && F.every(p => p.nx); };
  const begin = s => { box.x = s.ex; box.t = s.ti; box.n = s.n0; save(); let N = SIZES[s.n0][1]; if (s.ex === 3) { if (!box.m.length) return say(s, 'click'); N = min(N || 1e3, box.m.length); s.mode = 'miss'; } s.N = N; s.n = 0; s.soon = null; s.used.clear(); to(s, 'intro'); talk(s, 'hello'); say(s, 'grim'); };
  // On the big screen (force) that goes on at once, but not in a scene's first moment. A phone's tap may come early: it is kept until the scene may end (WAIT)
  const WAIT = { intro: .6, doom: 1, why: .4, final: 1.4 }, next = (s, p, force) => { if (!WAIT[s.ph]) return; if (!force) p.nx = 1; else if (T(s) > WAIT[s.ph]) s.skip = 1; };
  const setup = (s, k, v) => { if (k === 'k') { if (s.cp && v >= 0 && v < 8 && s.mn !== v) { setMany(v); s.mn = v; say(s, 'pick'); } return; } const L = { x: EXAMS, t: TIMES, n: SIZES, c: CPU }[k]; if (!L || !L[v]) return; if (k === 'c') { if (s.cp !== v) { setCpu(v - 1); s.cp = v; say(s, 'pick'); } return; } if (k === 'x' && v === 3 && !box.m.length) { s.nope = s.X; return say(s, 'click'); } const f = { x: 'ex', t: 'ti', n: 'n0' }[k]; if (s[f] !== v) { s[f] = v; say(s, 'pick'); } };
  function answer(s, p, o, ms) { if (s.ph !== 'ask' || p.ans !== null || !(o >= 0 && o < 4) || p.cut?.includes(o)) return false; const t = T(s); p.guest = 0; p.ans = o | 0; p.tm = clamp(ms > 0 ? ms / 1000 : t, max(0, t - .8), t); say(s, 'lock', 1 + (s.ps.indexOf(p) % 5) * .07); return true; }
  function senior(s, p) { if (s.ph !== 'ask' || p.ans !== null || p.cut || p.ask < 1) return; p.ask--; p.cut = mixed([0, 1, 2, 3].filter(i => i !== s.q.r)).slice(0, 2).sort(); say(s, 'phone'); }
  const take = (s, p, i) => { if (s.ph !== 'why' || !p.pick?.[i]) return; s.trap = p.pick[i]; s.traps = [s.trap, ...s.traps.filter(k => k !== s.trap)]; p.pick = null; s.chose = [p, s.X]; say(s, 'evil'); };

  /* ---------- the big screen ---------- */
  const face = (z, w = 800) => `${w} ${z}px Figtree,sans-serif`;
  const rows = (c, t, w) => { const L = []; let l = ''; for (const q of t.split(' ')) { const n = l ? l + ' ' + q : q; if (l && c.measureText(n).width > w) { L.push(l); l = q; } else l = n; } L.push(l); return L; };
  // Text at the largest size that fits into w by h
  const sizes = new Map(), K = D.still; document.fonts?.addEventListener?.('loadingdone', () => sizes.clear());
  const fit = (c, t, w, h, hi, lo, lh = 1.2) => { const q = [w, h, hi, lo, lh, t].join('|'); let F = sizes.get(q); if (!F) { if (sizes.size > 300) sizes.clear(); sizes.set(q, F = sizeUp(c, t, w, h, hi, lo, lh)); } return F; };
  const sizeUp = (c, t, w, h, hi, lo, lh) => { for (let z = hi; ; z -= 2) { c.font = face(z); const L = rows(c, t, w); if (z > lo && (L.length * z * lh > h || L.some(l => c.measureText(l).width > w))) continue; let B = L, m = w; while (L.length > 1 && m > w * .5) { m -= w * .03; const n = rows(c, t, m); if (n.length > L.length) break; B = n; } return { L: B, z, lh: z * lh, h: L.length * z * lh }; } };
  const write = (c, F, x, y, col, al = 'left') => { c.font = face(F.z); c.fillStyle = col; c.textAlign = al; c.textBaseline = 'middle'; F.L.forEach((l, i) => c.fillText(l, x, y + F.lh * (i + .54))); };
  const text = (c, t, x, y, z, col, al = 'left', w) => { c.font = face(z); c.fillStyle = col; c.textAlign = al; c.textBaseline = 'middle'; c.fillText(t, x, y, w); };
  // A box with an ink line, as everywhere in laro. d: how deep its shadow falls
  const ri = (c, x, y, w, h, r, f, d = 0) => { if (d) { c.fillStyle = INK; c.beginPath(); c.roundRect(x - 3, y - 3 + d, w + 6, h + 6, r + 3); c.fill(); } c.beginPath(); c.roundRect(x, y, w, h, r); c.lineWidth = 7; c.strokeStyle = INK; c.stroke(); c.fillStyle = f; c.fill(); }, PAPER = '#fff6e0';
  const heart = (c, x, y, r, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(x, y + r * .95); c.bezierCurveTo(x - r * 1.8, y - r * .3, x - r * .8, y - r * 1.4, x, y - r * .45); c.bezierCurveTo(x + r * .8, y - r * 1.4, x + r * 1.8, y - r * .3, x, y + r * .95); c.fill(); }, tick = (c, x, y, r, col, w = r * .42) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(x - r * .8, y); c.lineTo(x - r * .2, y + r * .6); c.lineTo(x + r * .85, y - r * .65); c.stroke(); }, cross = (c, x, y, r, col, w = r * .42) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - r, y - r); c.lineTo(x + r, y + r); c.moveTo(x + r, y - r); c.lineTo(x - r, y + r); c.stroke(); };
  const bubble = (c, s, x, y, w, h, tx, ty, hi = 30) => { const q = clamp((s.X - s.lineAt) / .2, 0, 1); if (!s.line || q <= 0) return; c.save(); c.globalAlpha = q; K(c, 'said', c => { const F = fit(c, s.line, w - 34, h - 24, hi, 17, 1.16), bh = F.h + 26, by = y + (h - bh) / 2; c.fillStyle = CREAM; c.beginPath(); c.moveTo(x + 6, by + bh / 2 - 14); c.lineTo(tx, ty); c.lineTo(x + 6, by + bh / 2 + 16); c.closePath(); c.fill(); rr(c, x, by, w, bh, 20, CREAM); write(c, F, x + w / 2, by + 13, INK, 'center'); }, [tx - 4, y - 24, x + w - tx + 8, h + 48], 0, 0, s.line); c.restore(); }, talks = s => { const d = s.X - s.lineAt; return d > 0 && d < min(2.2, (s.line || '').length * .045) ? 1 : 0; };
  const poster = (c, id, x, y, w) => { c.save(); c.beginPath(); c.rect(x, y, w, w * H / W); c.clip(); c.translate(x, y); c.scale(w / W, w / W); try { D.scene(c, D.traps[id], [{ ci: 4 }, { ci: 1 }], D.traps[id].pic, true); } catch {} c.restore(); };

  const SPOT = [[30, 488], [808, 488], [30, 594], [808, 594]], BW = 762, BH = 94;
  // Everything about a question that stands still is a layer (see still in doom.js): drawn once, and for the next question before it is on
  const laid = (c, q) => { const pic = Pics.has(q.pic); return { q: fit(c, q.q, pic ? 1030 : 1460, 306, pic ? 58 : 72, 30, 1.18), a: i => fit(c, q.a[i], BW - 118, BH - 14, 40, 24, 1.08), w: fit(c, q.why, 1340, 84, 38, 24, 1.14), r: fit(c, q.a[q.r], 1330, 74, 46, 28, 1.05), d: fit(c, q.why, 1480, 72, 32, 22, 1.12) }; }, odd = q => q.n % 2, own1 = q => q.id + ':' + q.o.join('') + ':' + q.n;
  function header(c, s, q = s.q) {
    const x2 = twice({ N: s.N, n: q.n, blue: q.blue }) > 1, tip = q.n < 3 && (q !== s.q || s.ph === 'ask') && s.ps.some(p => p.pid === 'kb') ? touch() ? 'Tap an answer' : 'Press 1 to 4, or click' : '';
    K(c, 'head' + odd(q), c => {
      const part = Q.parts[q.s]; c.font = face(28); const a = c.measureText(part).width, b = min(760, c.measureText(q.t).width); rr(c, 30, 12, a + 34, 44, 14, SUN); text(c, part, 47, 35, 28, INK); text(c, q.t, 30 + a + 50, 35, 28, '#fff', 'left', 760);
      const n = s.N ? `Question ${q.n} of ${s.N}` : 'Question ' + q.n; text(c, n, 1570, 35, 28, '#fff', 'right'); let x = 1570 - c.measureText(n).width - 18; for (const [on, t, bg, fg] of [[x2, 'Double points', '#ff86c6', INK], [q.blue, 'Code blue', '#1f66d6', '#fff']]) if (on) { c.font = face(24); const w = c.measureText(t).width + 30; rr(c, x - w, 14, w, 40, 14, bg); text(c, t, x - w / 2, 35, 24, fg, 'center'); x -= w + 10; }
      if (tip) text(c, tip, 30 + a + 50 + b + 50, 35, 24, '#ffe9a8');
    }, [24, 6, 1552, 58], 0, 0, own1(q) + tip + x2);
  }
  // The time left, as the heartbeat of whoever is still thinking
  const BEAT = 1 / .0082, WAVE = [[0, 0], [.02, -4], [.035, -5], [.05, -4], [.075, 4], [.12, -19], [.16, 14], [.185, 0], [.3, 0], [.335, -4], [.37, -6], [.405, -4], [.44, 0]]; // one heartbeat: how wide it is, and its line
  function pulse(c, col, dx = 0) { K(c, 'pulse' + col, c => { c.strokeStyle = col; c.lineWidth = 4; c.lineJoin = c.lineCap = 'round'; c.beginPath(); for (let x = -BEAT; x < 1450; x += BEAT) for (const [q, y] of WAVE) c.lineTo(x + q * BEAT, 90 + y); c.stroke(); }, [44 - BEAT, 66, 1404 + BEAT, 48], dx); }
  const panel = c => K(c, 'panel', c => { rr(c, 30, 66, 1540, 48, 14, '#0b1512'); c.fillStyle = '#ffffff0c'; for (let i = 1; i < 14; i++) c.fillRect(30 + i * 104, 66, 2, 48); }, [28, 64, 1544, 52]);
  function timer(c, s, t) {
    const L = clamp(1 - t / s.T, 0, 1), left = max(0, s.T - t), hot = left < 5, col = hot ? '#ff5a4d' : s.blue ? '#6db3ff' : L < .5 ? '#ffb13d' : '#4dff88', x1 = 48 + 1396 * L, f = 1 + (1 - L) * 1.9; panel(c);
    c.save(); c.beginPath(); c.rect(46, 66, max(0, x1 - 46), 48); c.clip(); pulse(c, col, t * f % 1 * BEAT); c.restore(); heart(c, x1, 90, 10 + (hot ? abs(sin(t * 9)) * 4 : 0), col); text(c, String(ceil(left)), 1508, 92, 38, col, 'center');
  }
  // The question's picture, dot for dot
  const pict = (c, id, x, y, w) => { const m = c.getTransform(), v = Pics.get(id, Math.round(w * m.a)); if (!v) return; c.save(); c.setTransform(1, 0, 0, 1, Math.round(m.a * x + m.e), Math.round(m.d * y + m.f)); c.drawImage(v, 0, 0); c.restore(); };
  function sheet(c, q, slide = 1) {
    K(c, 'card' + odd(q), c => { const pic = Pics.has(q.pic), y = 126, F = laid(c, q).q; ri(c, 33, y, 1534, 342, 26, CREAM, 8); write(c, F, pic ? 66 : 800, y + (346 - F.h) / 2, INK, pic ? 'left' : 'center'); if (pic) { rr(c, 1114, y + 4, 452, 338, 22, '#e9e2d4'); try { pict(c, q.pic, 1120, y + 8, 440); } catch {} } }, [26, 122, 1548, 362], 0, (slide - 1) * 420, own1(q));
  }
  // One answer. good: it was the right one, so it grows a little and gets a tick
  const box1 = (c, q, i, good) => { const [bg, fg] = BOX[i], [x, y] = SPOT[i]; if (good) rr(c, x - 7, y - 7, BW + 14, BH + 14, 26, '#fff'); ri(c, x + 3, y, BW - 6, BH - 3, 20, bg, 8); rr(c, x + 11, y + 11, 72, 72, 15, fg === INK ? '#1d1a1626' : '#ffffff2e'); if (good) tick(c, x + 47, y + 48, 26, fg, 11); else label(c, ABC[i], x + 47, y + 50, 50, fg, null); const F = laid(c, q).a(i); write(c, F, x + 102, y + (BH - F.h) / 2, fg); };
  const choice = (c, q, i, dy = 0) => dy < 412 && K(c, 'box' + i + odd(q), c => box1(c, q, i), [SPOT[i][0] - 3, SPOT[i][1] - 3, BW + 6, BH + 12], 0, dy, own1(q));
  // The right one: it pops, then rests. p: how far the pop is
  const winner = (c, q, p) => { const i = q.r, [x, y] = SPOT[i], k = 1 + .035 * sp(p); c.save(); c.translate(x + BW / 2, y + BH / 2); c.scale(k, k); c.translate(-x - BW / 2, -y - BH / 2); if (p < 1) box1(c, q, i, true); else K(c, 'good', c => box1(c, q, i, true), [x - 9, y - 9, BW + 18, BH + 18], 0, 0, own1(q)); c.restore(); };
  const heads = (c, s, i, x, y, on) => { const L = s.ps.filter(p => p.ans === i); L.forEach((p, j) => { const q = sp(clamp((T(s) - .08 * j) / .4, 0, 1)) || 0; if (q > 0) buddy(c, x + BW - 30 - j * 42, y + 2, 19 * q, p.ci, { happy: on > 0, ko: on < 0 }); }); };
  function boxes(c, s, slide = 1) {
    const t = T(s), rv = s.ph === 'reveal', shown = rv && t > .95, hop1 = rv && !shown ? floor(t * 9 + 1) * 7 % 4 : -1, solo = folks(s).length < 2 && folks(s)[0]?.pid === 'kb' && folks(s)[0].cut;
    SPOT.forEach(([x, y], i) => {
      const good = shown && i === s.q.r; if (shown && !good || solo && solo.includes(i) && s.ph === 'ask') c.globalAlpha = .32;
      if (good) winner(c, s.q, clamp((t - .95) / .5, 0, 1));
      else { const dy = (1 - clamp(slide * 1.6 - i * .15, 0, 1)) ** 2 * 420; choice(c, s.q, i, dy); if (hop1 === i) rr(c, x, y, BW, BH, 20, '#ffffff40'); }
      c.globalAlpha = 1; if (rv) heads(c, s, i, x, y, shown ? good ? 1 : -1 : 0);
    });
  }
  const kbp = s => s.ps.find(p => p.pid === 'kb' && !p.bot);
  const ring = (c, x, Y, k, a, b) => { c.lineWidth = 7; c.strokeStyle = a; c.beginPath(); c.ellipse(x, Y + 3, 58 * k, 13 * k, 0, 0, TAU); c.stroke(); c.strokeStyle = b; c.setLineDash([13, 11]); c.beginPath(); c.ellipse(x, Y + 3, 58 * k, 13 * k, 0, 0, TAU); c.stroke(); c.setLineDash([]); };
  function people(c, s, o = {}) {
    const n = s.ps.length, X0 = o.x0 ?? 905, w = min(200, (o.w || 930) / n), k = min(.86, w / 142), t = T(s), Y = 838, top = s.ps.reduce((m, p) => p.score > m.score ? p : m, s.ps[0]), rv = s.ph === 'reveal' && t > .95, wh = s.ph === 'why', lift = s.ph === 'setup' || s.ph === 'intro';
    K(c, 'row', c => s.ps.forEach((p, i) => {
      const x = X0 + (i - (n - 1) / 2) * w; D.shadow(c, x, Y + 4, (lift ? 46 : 48) * k, .3); if (!lift) ring(c, x, Y, k, INK, SUN); text(c, p.nm, x, Y + 29, min(23, w / 6.2), '#fff', 'center', w - 8); if (lift) return;
      const sc = String(p.score); c.font = face(20); const ws = c.measureText(sc).width; let h = x - (ws + 8 + (p.gh ? 0 : 3 * 19)) / 2; if (!p.gh) for (let j = 0; j < 3; j++) heart(c, h + 9 + j * 19, Y + 51, 7, j < p.hp ? '#ff5a4d' : '#ffffff30'); text(c, sc, h + (p.gh ? 4 : 3 * 19 + 8), Y + 52, 20, SUN);
    }), [X0 - n * w / 2 - 4, 816, n * w + 8, 84], 0, 0, [lift, X0, ...s.ps.map(p => p.nm + '|' + p.hp + p.gh + '|' + p.score)].join('/'));
    s.ps.forEach((p, i) => { const x = X0 + (i - (n - 1) / 2) * w, good = (rv || wh) && p.ok === 1, bad = (rv || wh) && p.ok === 0, a = t - .95;
      if (rv && bad && !p.gh && floor(t * 8) % 2) ring(c, x, Y, k, RED, '#fff');
      const bl = (s.X * .8 + i * .37) % 3.1 < .09, up = rv && good ? 2.5 + sin(t * 14) * .3 : lift && (s.X * .5 + i * .31) % 3 < .5 ? 2.4 + sin(s.X * 12) * .3 : .25, late = s.ph === 'ask' && s.T - t < 5 && p.ans === null; if (p.gh) D.ghost(c, x, Y - 8 + sin(s.X * 2.2 + i) * 6, k * .9, p, { t: s.X + i, happy: good, ko: bad && rv, blink: bl });
      else { D.doc(c, x + (rv && bad ? sin(t * 55) * 2.4 : 0), Y - (rv && good ? abs(sin(a * 9)) * 30 * max(0, 1 - a / 1.3) : 0), k, p, { happy: good, crown: p === top && p.score > 0, la: rv && bad ? .9 : rv && good ? up : .25, ra: up, stand: up === .25 && !(rv && bad), fear: late || rv && bad, yell: rv && bad, sweat: late || rv && bad ? s.X : undefined, blink: bl, lx: s.ph === 'ask' && p.ans === null ? sin(s.X * .9 + i * 2) : 0, ly: s.ph === 'ask' && p.ans === null ? -.8 : rv && bad ? .8 : 0 }); if (wh && bad) { c.save(); c.translate(x + 9 * k, Y - 128 * k); c.rotate(.5); rr(c, -13 * k, -5 * k, 26 * k, 10 * k, 4, '#f3d2b3'); c.rotate(PI / 2); rr(c, -13 * k, -5 * k, 26 * k, 10 * k, 4, '#f3d2b3'); c.restore(); } }
      if (s.ph === 'ask' && p.ans !== null) { const q = sp(clamp((t - p.tm) / .4, 0, 1)), z = 17 * q, X = x + 34 * k, y = Y - 66 * k; if (q > 0) { c.fillStyle = GREEN; c.beginPath(); c.arc(X, y, z + 3, 0, TAU); c.fill(); tick(c, X, y, z * .6, '#fff', 5); } }
      if (rv && good) { c.globalAlpha = clamp(2.4 - a * 1.6, 0, 1); label(c, p.gain === 'back' ? 'Back to life!' : p.gain === 'heart' ? '+1 heart' : p.gain === 'senior' ? '+1 senior' : '+' + p.pts, x, Y - 178 * k - eo(min(1, a)) * 26, p.gain ? 30 : 36, p.gain ? '#ff86c6' : SUN); c.globalAlpha = 1; } });
  }
  // What gets the next victim: a sign, or what the fastest may choose from
  const picture = (c, trap, dy = 0) => K(c, 'sign' + trap, c => poster(c, trap, 1403, 734, 160), [1403, 734, 160, 90], 0, dy);
  function board(c, s) {
    const pk = s.ph === 'why' && s.picker?.pick && !s.fin ? s.picker : null, kb = pk?.pid === 'kb', top = s.fin ? 'Last trap' : s.ph === 'why' ? 'Up next' : 'Wrong gets you', d = s.chose ? s.X - s.chose[1] : 9;
    K(c, 'board', c => {
      rr(c, 1388, 704, 190, 184, 14, '#5d3b20'); rr(c, 1392, 700, 182, 182, 12, '#8a5a34'); if (!pk) { text(c, top, 1483, 718, 21, '#ffe9a8', 'center', 168); return text(c, D.traps[s.trap].n, 1483, 852, 25, '#fff', 'center', 168); }
      text(c, kb ? 'Pick the next one' : pk.nm + ' picks', 1483, 720, 22, '#fff', 'center', 168); pk.pick.forEach((k, i) => { rr(c, 1400, 736 + i * 48, 166, 43, 10, CREAM); text(c, (kb ? i + 1 + '. ' : '') + D.traps[k].n, 1483, 758 + i * 48, 21, INK, 'center', 154); });
    }, [1384, 696, 198, 196], 0, 0, pk ? kb + pk.nm + pk.pick : top + s.trap); if (!pk) picture(c, s.trap, d < .5 ? -14 * sin(d * 2 * PI) : 0);
  }
  const host1 = (c, s, o = {}) => { c.save(); c.beginPath(); c.rect(0, 690, 440, 210); c.clip(); D.reaper(c, 112, 878, .86, { t: s.X, talk: talks(s), arm: .4 + sin(s.X * 1.3) * .15, blink: s.X % 3.7 < .1, lx: 1, ...o }); c.restore(); }, said = (c, s) => bubble(c, s, 214, 708, 222, 128, 160, 748, 30);
  const iris = (c, k) => { if (k >= 1) return; c.fillStyle = INK; if (calm) { c.globalAlpha = 1 - max(0, k); c.fillRect(-20, -20, W + 40, H + 40); c.globalAlpha = 1; return; } c.beginPath(); c.rect(-20, -20, W + 40, H + 40); c.arc(800, 480, max(0, k) * 950, 0, TAU, true); c.fill(); };

  // The setup screen: what each button is and where. The person with the first phone sees the same buttons there.
  const PLACE = () => { const L = []; EXAMS.forEach((e, i) => L.push(['x', i, 520 + i % 4 * 262, 178 + (i / 4 | 0) * 64, 250, 55])); TIMES.forEach((e, i) => L.push(['t', i, 520 + i * 349, 336, 337, 62])); SIZES.forEach((e, i) => L.push(['n', i, 520 + i * 349, 436, 337, 54])); CPU.forEach((e, i) => L.push(['c', i, 520 + i * 146, 528, 138, 54])); L.push(['k', -1, 1262, 528, 62, 54], ['k', 1, 1493, 528, 62, 54]); L.push(['go', 0, 520, 604, 1035, 84]); return L; }, SETS = PLACE();
  function menu(c, s) {
    const r0 = rankOf(box.r), nx = RANKS[r0 + 1], kp = kbp(s), kb = !!kp || !folks(s).length, [a, b] = count(s.ex), no = s.X - s.nope < 2.5, mute = asleep(), foc = s.byKey ? s.row : -1, m = s.ps.length, w1 = min(150, 1020 / m), fr = code() && s.ps.filter(p => !p.bot && p.pid !== 'kb').length < 8 ? code() : '';
    K(c, 'window', window1, [16, 206, 476, 450]); K(c, 'menu', c => {
      label(c, 'Grim Rounds', 1037, 74, 112, SUN); text(c, kp && box.r ? `${RANKS[r0][0]}: ${box.r} right so far${nx ? `, ${nx[1] - box.r} more to ${nx[0]}` : ''}. Met ${box.d.length} of ${Object.keys(D.traps).length} traps.` : `1,000 questions, four choices, ${Object.keys(D.traps).length} ways to go`, 1037, 146, 27, kp && box.r ? '#ffe9a8' : '#fff', 'center', 1030);
      text(c, 'Time to answer', 522, 319, 24, '#ffe9a8'); text(c, 'Questions', 522, 419, 24, '#ffe9a8'); text(c, 'Computer players', 522, 511, 24, '#ffe9a8'); text(c, 'How many', 1264, 511, 24, '#ffe9a8'); if (foc === 4) rr(c, 1330, 528, 157, 54, 17, '#ffffff40'); text(c, s.cp ? s.mn ? '' + s.mn : 'Auto' : '0', 1408.5, 557, 30, s.cp ? '#fff' : '#ffffff66', 'center', 150);
      for (const [k, i, x, y, w, h] of SETS) { if (k === 'go') continue; if (k === 'k') { const off = !s.cp || (i < 0 ? s.mn < 1 : s.mn > 6); ri(c, x + 2, y + 1, w - 4, h - 7, 15, off ? '#b9b0c4' : PAPER, 5); text(c, i < 0 ? '−' : '+', x + w / 2, y + h / 2 + 1, 38, off ? '#1d1a1670' : INK, 'center'); continue; } const on = (k === 'x' ? s.ex : k === 't' ? s.ti : k === 'c' ? s.cp : s.n0) === i, dim = k === 'x' && i === 3 && !box.m.length, e = (k === 'x' ? EXAMS : k === 't' ? TIMES : k === 'c' ? CPU : SIZES)[i]; if (on && 'xtnc'[foc] === k) rr(c, x - 6, y - 6, w + 12, h + 12, 22, '#fff'); ri(c, x + 2, y + 1, w - 4, h - 7, 15, on ? SUN : dim ? '#b9b0c4' : PAPER, 5); const col = dim && !on ? '#1d1a1680' : INK, z = k === 'x' || k === 'c' ? 27 : 30; if (k === 't') { text(c, e[0], x + w / 2, y + 23, 29, col, 'center'); text(c, e[2], x + w / 2, y + 47, 20, on ? '#5d4a00' : '#5d5568', 'center'); } else text(c, k === 'x' && i === 3 ? `Missed ones (${box.m.length})` : k === 'n' && i < 2 ? e[0] + ' questions' : e[0], x + w / 2, y + h / 2 + 2, z, col, 'center', w - 16); }
      text(c, no ? 'No missed questions yet. Give it one round.' : s.ex === 3 ? `${b} to try again. Get one right and it leaves the list.` : `Seen ${a.toLocaleString('en-US')} of ${b.toLocaleString('en-US')} here. None comes back before you have seen them all.`, 1037, 718, 25, '#fff', 'center', 1030); mute ? text(c, 'Click this screen once for sound and music', 1037, 750, 23, SUN, 'center') : text(c, 'For review only. Check the answers against your own notes and books.', 1037, 750, 21, '#ffffffb8', 'center', 1030);
      s.ps.forEach((p, i) => text(c, p.nm, 1037 + (i - (m - 1) / 2) * w1, 872, 21, p.bot ? '#ffffff90' : '#fff', 'center', w1 - 6));
    }, [506, 8, 1066, 884], 0, 0, [s.ex, s.ti, s.n0, s.cp, s.mn, box.r, box.m.length, box.d.length, a, no, mute, foc, !!kp, ...s.ps.map(p => p.nm + p.bot)].join('|'));
    const [, , gx, gy, gw, gh] = SETS[SETS.length - 1], z = 1 + sin(s.X * 4) * .008, bw = gw * z, bh = gh * z, bx = gx + (gw - bw) / 2, by = gy + (gh - bh) / 2; ri(c, bx, by, bw, bh, 24, SUN, 9); K(c, 'start', c => { label(c, 'Start', gx + gw / 2 - (kb ? 60 : 0), gy + gh / 2 + 3, 58, INK, null); if (kb && !touch()) text(c, 'or press Space', gx + gw / 2 + 36, gy + gh / 2 + 4, 28, '#5d4a00'); }, [gx + 240, gy + 4, gw - 480, gh - 8], 0, 0, '' + kb + touch());
    if (fr) K(c, 'friends', c => text(c, `Friends can still join with code ${fr}`, 40, 27, 22, '#ffffffc0', 'left', 430), [36, 10, 440, 34], 0, 0, fr);
    D.reaper(c, 238, 872, 1.98, { t: s.X, talk: talks(s), arm: .5 + sin(s.X * 1.4) * .3, blink: s.X % 3.7 < .1 });
    K(c, 'hello', c => { const F = fit(c, s.line, 390, 120, 34, 20, 1.14); ri(c, 44, 52, 422, F.h + 36, 24, CREAM); c.beginPath(); c.moveTo(210, F.h + 84); c.lineTo(252, F.h + 118); c.lineTo(262, F.h + 84); c.lineWidth = 7; c.lineJoin = 'round'; c.strokeStyle = INK; c.stroke(); c.fillStyle = CREAM; c.beginPath(); c.moveTo(210, F.h + 80); c.lineTo(252, F.h + 118); c.lineTo(262, F.h + 80); c.fill(); write(c, F, 255, 70, INK, 'center'); }, [36, 48, 440, 230], 0, 0, s.line);
    s.ps.forEach((p, i) => buddy(c, 1037 + (i - (m - 1) / 2) * w1, 822 + abs(sin(s.X * 2.4 + i)) * -5, 27, p.ci, { blink: (s.X * .8 + i * .37) % 3.1 < .09, happy: (s.X * .5 + i * .31) % 3 < .5 }));
  }
  // The answer and the reason above a trap
  const verdict = (c, q) => K(c, 'verdict', c => { const [bg, fg] = BOX[q.r], L = laid(c, q), F = L.d; rr(c, 30, 14, 1540, 140, 22, '#1d1a16ea'); rr(c, 44, 25, 52, 46, 12, bg); label(c, ABC[q.r], 70, 50, 36, fg, null); text(c, q.a[q.r], 112, 50, min(40, L.r.z), '#7dffa5', 'left', 1430); write(c, F, 46, 80 + (68 - F.h) / 2, '#fff'); }, [28, 12, 1544, 144], 0, 0, own1(q));
  function scene(c, s) {
    const d = D.traps[s.trap], t = T(s), n = s.dead.length, open = eo(clamp(t / .4, 0, 1)); D.scene(c, d, s.dead, max(0, t - .1)); verdict(c, s.q);
    const S = s.dur - min(2, s.dur * .42), q = (t - S) / .16; if (q > 0) { const k = q < 1 ? mix(2.6, 1, ei(clamp(q, 0, 1))) : 1; c.font = face(33); const why2 = 'Cause: ' + s.cause, w = max(560, c.measureText(why2).width + 80), [sx, sy] = d.at ? d.at(n) : [800, 300], cx = clamp(sx, w / 2 + 26, W - w / 2 - 26), paper = c => { c.save(); c.rotate(-.05); c.scale(k, k); c.globalAlpha = clamp(q, 0, 1); rr(c, -w / 2, -76, w, 152, 18, '#fffdf8f2'); c.strokeStyle = '#c42a22'; c.lineWidth = 7; c.strokeRect(-w / 2 + 12, -64, w - 24, 128); label(c, 'Time of death ' + s.tod, 0, -24, 50, '#c42a22', null); text(c, why2, 0, 32, 33, INK, 'center'); c.restore(); };
      if (q < 1) { c.save(); c.translate(cx, sy); paper(c); c.restore(); } else K(c, 'paper', paper, [-w / 2 - 14, -84 - w * .026, w + 28, 168 + w * .052], cx, sy, why2 + s.tod);
      const m = min(150, 1100 / n), W2 = n * m + 24, Y = d.hy || 850; const z2 = min(10, m * .075), L = s.dead.map((p, i) => ({ p, x: 800 + (i - (n - 1) / 2) * m, e: t - S - .35 - i * .06, hp: p.hurt || p.guest ? p.hp : p.hp - 1 })); K(c, 'losses', c => { rr(c, 800 - W2 / 2, Y - 38, W2, 76, 24, '#1d1a16e0'); for (const { p, x, hp } of L) { buddy(c, x - m * .26, Y + 1, min(24, m * .19), p.ci, { ko: 1 }); for (let j = 0; j < 3; j++) heart(c, x + m * .02 + j * m * .17, Y, z2, j < hp ? '#ff5a4d' : '#ffffff30'); } }, [800 - W2 / 2 - 2, Y - 46, W2 + 4, 90], 0, 0, Y + L.map(q => q.p.ci + '' + q.hp).join());
      for (const { p, x, e, hp } of L) if (e < .5 && !p.guest) { const X = x + m * .02 + hp * m * .17, f = max(0, e); c.globalAlpha = 1 - f * 2; heart(c, X, Y - f * 60, z2 * (1 + f * 2), '#ff5a4d'); c.globalAlpha = 1; } }
    if (t > 1.1 && folks(s).length) { const h = kbp(s) ? touch() ? 'Tap to skip' : 'Space: skip' : 'Tap Next to skip'; K(c, 'skip', c => { c.font = face(22); const w = c.measureText(h).width + 32; rr(c, 1570 - w, 846, w, 40, 14, '#1d1a16b0'); text(c, h, 1570 - w / 2, 867, 22, '#fff', 'center'); }, [1300, 844, 272, 44], 0, 0, h); }
    iris(c, min(open, clamp((s.dur + .32 - t) / .3, 0, 1)));
  }
  const right1 = (c, s) => { const hs = s.ps.filter(p => p.ok > 0); K(c, 'right', c => { const q = s.q, [bg, fg] = BOX[q.r], R = laid(c, q).r; ri(c, 33, 488, 1534, 84, 20, bg, 7); rr(c, 41, 498, 66, 66, 14, fg === INK ? '#1d1a1626' : '#ffffff2e'); tick(c, 74, 531, 23, fg, 10); write(c, R, 126, 488 + (86 - R.h) / 2, fg); hs.forEach((p, i) => buddy(c, 1530 - i * 42, 490, 19, p.ci, { happy: 1 })); }, [26, 448, 1548, 136], 0, 0, own1(s.q) + hs.map(p => p.ci)); };
  const reason = (c, q) => K(c, 'reason', c => { const F = laid(c, q).w; ri(c, 33, 588, 1534, 94, 20, '#ffe9a8', 7); write(c, F, 62, 586 + (98 - F.h) / 2, INK); c.lineWidth = 9; c.strokeStyle = '#1d1a1630'; c.beginPath(); c.arc(1514, 635, 31, 0, TAU); c.stroke(); }, [26, 582, 1548, 112], 0, 0, own1(q));
  function lesson(c, s) {
    const t = T(s), q = eo(clamp(t / .35, 0, 1)), F = regulars(s), by = s.quick ? `Fastest: ${s.quick.nm}, ${s.quick.tm.toFixed(1)} s` : 'Nobody got it', go = kbp(s) ? `${touch() ? 'Tap' : 'Space'}: ${s.fin ? 'see the report' : 'next question'}` : F.length < 2 ? 'Tap Next to go on' : `Everyone taps Next to go on (${F.filter(p => p.nx).length} of ${F.length})`;
    sheet(c, s.q); right1(c, s); if (q < 1) c.globalAlpha = q; reason(c, s.q); c.globalAlpha = 1; const L = clamp(1 - t / s.dur, 0, 1); c.lineWidth = 9; c.lineCap = 'butt'; c.strokeStyle = INK; c.beginPath(); c.arc(1514, 635, 31, -PI / 2, -PI / 2 + TAU * L); c.stroke(); text(c, String(ceil(max(0, s.dur - t))), 1514, 637, 30, INK, 'center');
    K(c, 'fastest', c => { rr(c, 30, 66, 1540, 48, 14, '#0b1512'); text(c, by, 50, 91, 25, '#4dff88', 'left', 700); text(c, go, 1550, 91, 25, '#fff', 'right', 700); }, [28, 64, 1544, 52], 0, 0, by + go);
  }
  const ST = [[430, 210, 0], [240, 150, 1], [620, 112, 2]];
  function report(c, s) {
    const t = T(s), L = s.rk, all = s.ps.length, sum = `${Math.max(...folks(s).map(p => p.right), 0)} right before the end`;
    const names = () => { K(c, 'over', c => {
      label(c, s.N ? 'Rounds are over' : sum, 480, 74, 66, SUN); if (s.newBest || s.up) label(c, s.up ? `Promoted to ${s.up}!` : 'New best!', 480, 134, s.up ? 38 : 44, '#ff86c6');
      ST.forEach(([x, , i]) => { const p = L[i]; if (!p) return; text(c, p.nm, x, 854, 25, '#fff', 'center', 180); text(c, `${p.right} right, ${p.score}`, x, 882, 21, SUN, 'center', 190); });
      L.slice(3).forEach((p, i) => { const x = all < 6 ? 818 : i % 2 ? 866 : 770, y = 806 - (all < 6 ? i : i >> 1) * 108; buddy(c, x, y, 27, p.ci, { ko: p.gh }); text(c, p.nm, x, y + 44, 19, '#fff', 'center', 94); });
    }, [2, 24, 922, 874], 0, 0, sum + s.newBest + s.up + L.map(p => [p.nm, p.ci, p.gh, p.score])); };
    const up = i => sp(clamp((t - .3 - i * .35) / .5, 0, 1));
    ST.forEach(([x, h, i]) => { const p = L[i]; if (!p) return; const u = up(2 - i), y = 832 - h * u; P3(c, x, y, h); label(c, String(i + 1), x, y + 52, 58, INK, null); const z = 1.25; if (p.gh) D.ghost(c, x, y - 4 + sin(s.X * 2 + i) * 5, z * .9, p, { t: s.X, happy: i < 1 }); else { D.doc(c, x, y + 6 - (i < 1 ? abs(sin(s.X * 5)) * 12 : 0), z, p, { crown: i < 1, happy: 1, la: i < 1 ? 2.5 + sin(s.X * 9) * .2 : .3, ra: 2.3 }); c.save(); c.translate(x + 62 * z, y - 104 * z); c.rotate(.4); rr(c, -26, -9, 52, 18, 8, CREAM); rr(c, -5, -10, 10, 20, 3, RED); c.restore(); } });
    names(); K(c, 'report', c => paper(c, s), [924, 32, 652, 852], 0, (1 - eo(clamp((t - .2) / .5, 0, 1))) * 900, s.id);
    if (!calm) for (let i = 0; i < 46; i++) { const x = (i * 137.5 + sin(t * 2 + i) * 30) % 900, yy = (t * (90 + i * 7 % 80) + i * 71) % 1000 - 60; c.save(); c.translate(x, yy); c.rotate(t * 3 + i); c.fillStyle = COL[i % 8][0]; c.fillRect(-7, -4, 14, 8); c.restore(); }
    D.reaper(c, 112, 400, .92, { t: s.X, talk: talks(s), sad: !Object.keys(s.kill).length, arm: .8 }); K(c, 'bye', c => { const F2 = fit(c, s.line, 330, 110, 28, 18, 1.14); rr(c, 224, 176, 364, F2.h + 30, 18, CREAM); c.fillStyle = CREAM; c.beginPath(); c.moveTo(232, 196); c.lineTo(184, 226); c.lineTo(232, 222); c.fill(); write(c, F2, 406, 191, INK, 'center'); }, [180, 172, 412, 200], 0, 0, s.line); if (kbp(s) && t > 1.5) text(c, touch() ? 'Tap: finish' : 'Space: finish', 1570, 888, 21, '#fff', 'right');
  }
  function paper(c, s) {
    const X = 930, F = folks(s), sum = F.reduce((n, p) => n + p.asked, 0), ok = F.reduce((n, p) => n + p.right, 0), dead = Object.entries(s.kill).sort((a, b) => b[1] - a[1]), tot = dead.reduce((n, q) => n + q[1], 0), tp = Object.entries(s.topic).map(([k, [r, n]]) => [k, r / n]).sort((a, b) => a[1] - b[1]), weak = tp.filter(q => q[1] < .6).slice(0, 3).map(q => q[0]); rr(c, X, 44, 640, 836, 24, '#00000050'); rr(c, X, 36, 640, 836, 24, CREAM); label(c, 'Autopsy report', X + 320, 84, 52, '#c42a22', null); let y = 130; const line = (a, b) => { text(c, a, X + 34, y, 25, '#6b6250'); text(c, b, X + 606, y, 27, INK, 'right', 400); y += 42; };
    line('Right answers', sum ? `${ok} of ${sum}, ${Math.round(ok / sum * 100)}%` : 'None'); line('Deaths', tot ? `${tot}. Most by ${D.traps[dead[0][0]].n.toLowerCase()}` : 'None. How dull.'); if (kbp(s)) line('Rank', `${RANKS[rankOf(box.r)][0]}, ${box.r} right in all`); line('Read again', weak.length ? weak[0] : 'Nothing. Show-off.'); for (const w of weak.slice(1)) line('', w);
    const M = [...s.missed].sort((a, b) => b[1] - a[1]).slice(0, 5); y += 6; if (M.length) { rr(c, X + 30, y - 12, 580, 3, 1, '#d9cfb4'); text(c, 'What you missed', X + 34, y + 16, 26, '#c42a22'); y += 40; const L = M.map(([id]) => { const q = Q.list[id]; return [fit(c, q.q, 576, 84, 23, 17, 1.14), fit(c, q.a[0], 540, 50, 24, 18, 1.1)]; }); for (const [q, a] of L) { if (y + q.h + a.h > 856) break; write(c, q, X + 34, y, INK); tick(c, X + 46, y + q.h + a.lh * .56, 10, GREEN, 5); write(c, a, X + 68, y + q.h + 1, '#1a7a40'); y += q.h + a.h + 20; } } else { label(c, 'Nothing missed.', X + 320, y + 110, 46, GREEN, null); text(c, 'Dr. Grim is calling the dean.', X + 320, y + 168, 27, INK, 'center'); }
  }
  const P3 = (c, x, y, h) => { rr(c, x - 88, y, 176, h + 20, 10, '#c79200'); rr(c, x - 88, y, 176, h - 10, 10, SUN); rr(c, x - 88, y, 176, 16, 8, '#ffe07a'); };

  // What comes next, drawn into nothing: that leaves its layers ready for when they are needed. One layer at a time, and only while little else happens
  const air = document.createElement('canvas').getContext('2d'); if (air) air.canvas.width = air.canvas.height = 1; let jobs = [], jobOf = '', beat = 0;
  const ahead = (c, s) => {
    const ph = s.ph, q = ph === 'reveal' ? s.q : ph === 'intro' || ph === 'why' ? s.soon : null; if (!air || !q) return;
    const k = s.id + ph + own1(q) + s.trap, L = s.dead; if (jobOf !== k) {
      jobOf = k; const pick = s.picker?.pick || [], next = s.traps[L.length ? 1 : 0];
      jobs = ph === 'reveal' ? [c => winner(c, q, 1), ...(L.length ? [...[.05, .6, 1.2, 1.8, 2.5, 3.3, 4.2].map(u => c => D.scene(c, D.traps[s.trap], L, u)), c => verdict(c, q)] : []), c => reason(c, q), ...(next ? [c => picture(c, next)] : [])]
        : [c => sheet(c, q), c => header(c, s, q), ...SPOT.map((_, i) => c => choice(c, q, i)), panel, ...(q.blue ? ['#6db3ff', '#ff5a4d'] : ['#4dff88', '#ffb13d', '#ff5a4d']).map(col => c => pulse(c, col)), ...pick.map(k => c => picture(c, k))];
    }
    if (!jobs.length || T(s) < .15 || ++beat % 2) return; air.setTransform(c.getTransform()); try { if (!D.bit(() => jobs[0](air))) jobs.shift(); } catch { jobs.shift(); }
  };

  function window1(c) {
    const box = (x, y, w, h, r, f, lw = 5) => { c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = f; c.fill(); if (lw) { c.lineWidth = lw; c.strokeStyle = INK; c.stroke(); } };
    // the window of the ward, with the Main Building in the moonlight
    box(34, 236, 436, 400, 18, '#8a7fc0', 7); c.save(); c.beginPath(); c.roundRect(52, 254, 400, 364, 8); c.clip(); const n = c.createLinearGradient(0, 254, 0, 618); n.addColorStop(0, '#171b4a'); n.addColorStop(1, '#5a4a9c'); c.fillStyle = n; c.fillRect(50, 250, 404, 370); c.fillStyle = '#fff3c4'; c.beginPath(); c.arc(118, 318, 30, 0, TAU); c.fill(); c.fillStyle = '#ffffffb0'; for (let i = 0; i < 22; i++) c.fillRect(60 + i * 97 % 380, 262 + i * 61 % 170, 3, 3); if (L) L.place(c, 'main', 300, 618, .62, { night: 1 }); c.restore(); c.lineWidth = 7; c.strokeStyle = INK; c.strokeRect(52, 254, 400, 364); c.fillStyle = '#8a7fc0'; c.fillRect(246, 256, 12, 360); box(24, 626, 456, 22, 8, '#a79bd8');
    box(146, 214, 214, 44, 10, '#1c9a55', 5); text(c, 'UST Hospital', 253, 237, 27, PAPER, 'center');
  }
  function backdrop(c) {
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2b2350'); g.addColorStop(1, '#4b3f80'); c.fillStyle = g; c.fillRect(0, 0, W, H); for (let i = 0; i < 9; i++) { c.fillStyle = i % 2 ? '#ffffff08' : '#0000000d'; c.fillRect(i * 200 - 100, 0, 100, 800); }
    // the wall below, and the floor
    c.fillStyle = '#3f8f8a'; c.fillRect(0, 690, W, 116); c.fillStyle = '#57aaa2'; c.fillRect(0, 690, W, 14); c.fillStyle = INK; c.fillRect(0, 686, W, 5); c.fillRect(0, 802, W, 5);
    c.fillStyle = '#6f62ad'; c.fillRect(0, 807, W, 93); for (let i = -2; i < 14; i++) { c.fillStyle = '#5d4f9a'; c.beginPath(); c.moveTo(i * 140 + 60, 807); c.lineTo(i * 140 + 66, 807); c.lineTo(i * 170 - 90, 900); c.lineTo(i * 170 - 104, 900); c.fill(); } c.fillStyle = '#5d4f9a'; c.fillRect(0, 842, W, 4);
  }

  // Is there someone new in this place? (Someone who comes back has the same name, and keeps what they had)
  const seat = (s, p) => { if (p.hp === undefined) grim.late(s, p); else if (p.pid && p.pid !== p.sid) { if (p.nm !== p.sname && s.ph !== 'setup' && s.ph !== 'final') grim.late(s, p); p.sid = p.pid; p.sname = p.nm; } };
  const grim = {
    ...Games.grim, rate: 40, tune: s => s.ph === 'ask' && s.T - T(s) < 5.5 || s.blue && s.ph === 'ask' || s.N > 5 && s.n > s.N - 3 && s.ph !== 'final' ? 'hurry' : 'rounds', loud: s => s.ph === 'ask' ? .85 : s.ph === 'doom' ? .3 : s.ph === 'reveal' ? .25 : s.ph === 'final' ? .5 : .7, bg: backdrop,
    init(s) { Object.assign(s, { ph: 'setup', X: 0, at: 0, ex: box.x, ti: box.t, n0: box.n, cp: s.none ? 0 : s.cpu + 1, mn: many(), N: 0, n: 0, row: 0, byKey: 0, nope: -9, used: new Set(), told: [], line: '', lineAt: 0, traps: ['razor', 'shark', ...mixed(Object.keys(D.traps).filter(k => k !== 'razor' && k !== 'shark'))], q: null, dead: [], back: [], kill: {}, topic: {}, missed: new Map(), lastBlue: 0, over: 0, skip: 0, up: '', id: Math.random() * 1e6 | 0, soon: null, chose: null }); s.trap = s.traps[0]; if (s.ex === 3 && !box.m.length) s.ex = 0; for (const p of s.ps) { fresh(p, s); p.sid = p.pid; p.sname = p.nm; } s.line = any(SAY.hello); s.lineAt = .3; },
    // Someone new, in a place of their own or in that of a computer: three hearts, and the points of whoever has the fewest
    late(s, p) { fresh(p, s); p.sid = p.pid; p.sname = p.nm; p.guest = /^(ask|reveal|doom|why)$/.test(s.ph) ? 1 : 0; if (s.ph === 'reveal') s.dead = s.dead.filter(q => q !== p); if (s.ph !== 'setup' && s.ph !== 'intro') { p.score = min(...s.ps.filter(q => q !== p).map(q => q.score), 1e9); if (p.score > 1e8) p.score = 0; } },
    step(s) {
      s.X += 1 / 60; const t = T(s), ph = s.ph; for (const p of s.ps) seat(s, p); const go = s.skip || ready(s); s.skip = 0; if (!s.soon && t > .1 && (ph === 'intro' || ph === 'why' && !s.fin)) s.soon = draft(s);
      if (ph === 'intro') { if (t > 3 || go && t > WAIT.intro) ask(s); }
      else if (ph === 'ask') {
        const F = regulars(s), left = s.T - t; for (const p of s.ps) if (p.bot && !gone(s, p) && p.ans === null && t > p.bt) { choose(s, p); p.tm = t; say(s, 'lock', 1 + (s.ps.indexOf(p) % 5) * .07); } if (left < 5 && F.some(p => p.ans === null)) { const b = ceil(left); if (b !== s.beep && b > 0) { s.beep = b; say(s, 'beep', 1 + (5 - b) * .06); } }
        if (!s.end && (F.length ? F : s.ps).every(p => p.ans !== null)) s.end = s.X + .5; if (left < 0 && !s.flat && F.some(p => p.ans === null)) { s.flat = 1; say(s, 'flat'); } if (s.end && s.X > s.end || left < -.35) { s.flat = 0; judge(s); }
      } else if (ph === 'reveal') { if (t > .95 && !s.rung) { s.rung = 1; tally(s); const F = folks(s), ok = (F.length ? F : s.ps).some(p => p.ok > 0); say(s, ok ? 'right' : 'wrong'); if (s.dead.length) s.gasp = s.X + .4; } if (s.gasp && s.X > s.gasp) { s.gasp = 0; say(s, 'gasp'); } if (t > (s.dead.length ? 2.1 : 2.3)) s.dead.length ? doom(s) : why(s); }
      else if (ph === 'doom') { while (s.ci < s.cues.length && t - .1 >= s.cues[s.ci][0]) { const q = s.cues[s.ci++]; say(s, q[1], q[2]); } while (s.ji < s.jolts.length && t - .1 >= s.jolts[s.ji][0]) s.shake = max(s.shake, s.jolts[s.ji++][1]); if (!s.stamped && t > s.dur - min(2, s.dur * .42) + .12) { s.stamped = 1; say(s, 'stamp'); hurt(s); } if (t > s.dur + .32 || go && t > WAIT.doom) why(s); }
      else if (ph === 'why') { if (t > s.dur || go && t > WAIT.why) s.fin ? wrap(s) : ask(s); }
      else if (ph === 'final' && (t > 16 || go && t > WAIT.final)) s.over = 1;
    },
    draw(c, s) {
      c.save(); c.beginPath(); c.rect(0, 0, W, H); c.clip(); const t = T(s), ph = s.ph;
      if (ph === 'setup') menu(c, s); else if (ph === 'final') report(c, s); else if (ph === 'doom') scene(c, s);
      else if (ph === 'intro') { const q = sp(clamp(t / .6, 0, 1)); D.reaper(c, 800, 772 + (1 - q) * 500, 2.45, { t: s.X, talk: talks(s), arm: 1.2 + sin(t * 4) * .3, laugh: t > 1.9 }); K(c, 'morning', c => { const F = fit(c, s.line, 1080, 130, 54, 30); rr(c, 230, 40, 1140, F.h + 40, 28, CREAM); write(c, F, 800, 60, INK, 'center'); }, [226, 36, 1148, 220], 0, 0, s.line); people(c, s, { w: 1500, x0: 800 }); }
      else { const sl = ph === 'ask' ? eo(clamp(t / .38, 0, 1)) : 1; header(c, s); host1(c, s, ph === 'reveal' && t > .95 ? { laugh: s.dead.length, sad: !s.dead.length } : ph === 'why' ? { sad: !s.dead.length } : {}); if (ph === 'why') lesson(c, s); else { timer(c, s, ph === 'ask' ? t : s.stop); sheet(c, s.q, sl); boxes(c, s, sl); } people(c, s); board(c, s); said(c, s); if (ph === 'ask' && s.blue) { c.fillStyle = `rgba(60,140,255,${.1 + .09 * sin(t * 9)})`; c.fillRect(0, 0, W, H); }
        const p = kbp(s); if (p && ph === 'ask' && p.ans === null && (p.ask > 0 || p.cut)) { const w = p.cut ? `Senior: not ${ABC[p.cut[0]]} or ${ABC[p.cut[1]]}` : `${touch() ? 'Ask' : 'S: ask'} a senior (${p.ask})`; K(c, 'senior', c => { rr(c, 212, 846, 226, 42, 13, p.cut ? '#ffffff22' : '#ff86c6'); text(c, w, 325, 868, 21, p.cut ? '#fff' : INK, 'center', 214); }, [210, 844, 230, 46], 0, 0, w); } if (ph === 'why' && t < .3) iris(c, t / .3); }
      c.restore(); ahead(c, s);
    },
    act(s, p, k) { const m = /^([a-z]+)(\d*)(?::(\d+))?(?::(\d+))?$/.exec(k); if (!m) return; const v = +m[2], n = +m[3], fits = m[3] === undefined || n === s.n; if (m[1] === 'a') { if (n === s.n) answer(s, p, v, +m[4]); } else if (m[1] === 'l') { if (n === s.n) senior(s, p); } else if (m[1] === 'p') { if (fits) take(s, p, v); } else if (m[1] === 'next') { if (fits && (!m[2] || ['doom', 'why', 'final'][v] === s.ph)) next(s, p); } else if (s.ph === 'setup' && (p.pid === 'kb' || p.pid === host())) { if (m[1] === 's') begin(s); else setup(s, m[1], v); } },
    // Keys and clicks on the big screen. They set up the game and skip even when only phones play; answers need the keyboard player.
    key(s, p, k) {
      const n = /^(?:Digit|Numpad)([1-8])$/.exec(k)?.[1], a = n ? n - 1 : ['KeyA', 'KeyB', 'KeyC', 'KeyD'].indexOf(k), go = k === 'Space' || k === 'Enter' || k === 'NumpadEnter';
      if (s.ph === 'setup') { if (go) begin(s); else if (/^Arrow/.test(k)) { s.byKey = 1; if (s.row === 4 && k !== 'ArrowUp') { if (k !== 'ArrowDown') setup(s, 'k', s.mn + (k === 'ArrowRight' ? 1 : -1)); return; } const L = [EXAMS, TIMES, SIZES, CPU], f = ['ex', 'ti', 'n0', 'cp'][s.row], d = k === 'ArrowRight' ? 1 : k === 'ArrowLeft' ? -1 : 0; if (d) { const m = L[s.row].length; let v = (s[f] + d + m) % m; if (s.row === 0 && v === 3 && !box.m.length) v += d; setup(s, 'xtnc'[s.row], v); } else if (s.row === 0 && (k === 'ArrowDown' ? s.ex < 4 : s.ex > 3)) { const v = s.ex + (k === 'ArrowDown' ? 4 : -4); setup(s, 'x', v === 3 && !box.m.length ? 2 : v); } else s.row = clamp(s.row + (k === 'ArrowDown' ? 1 : -1), 0, 4); } return; }
      if (s.ph === 'ask') { if (p && a >= 0 && a < 4) answer(s, p, a, 0); else if (p && k === 'KeyS') senior(s, p); return; } if (s.ph === 'why' && p?.pick && n && a < 3) return take(s, p, a); if (go) next(s, p, 1);
    },
    press(s, p, x, y) {
      const inn = (X, Y, w, h) => x >= X && x <= X + w && y >= Y && y <= Y + h; if (s.ph === 'setup') { const b = SETS.find(q => inn(...q.slice(2))); if (b) { s.byKey = 0; b[0] === 'go' ? begin(s) : setup(s, b[0], b[0] === 'k' ? s.mn + b[1] : b[1]); } return; }
      if (s.ph === 'ask') { if (!p) return; const i = SPOT.findIndex(q => inn(q[0], q[1], BW, BH)); if (i >= 0) answer(s, p, i, 0); else if (inn(212, 846, 226, 42)) senior(s, p); return; } if (s.ph === 'why' && p?.pick) { const i = p.pick.findIndex((k, i) => inn(1400, 736 + i * 48, 166, 43)); if (i >= 0) return take(s, p, i); } next(s, p, 1);
    },
    // Is there something to click here? For the hand of the mouse
    hit(s, p, x, y) { const inn = (X, Y, w, h) => x >= X && x <= X + w && y >= Y && y <= Y + h; if (s.ph === 'setup') return SETS.some(q => inn(...q.slice(2)) && !(q[0] === 'x' && q[1] === 3 && !box.m.length) && !(q[0] === 'k' && (!s.cp || s.mn + q[1] < 0 || s.mn + q[1] > 7))); if (s.ph === 'ask') return !!p && p.ans === null && (SPOT.some((q, i) => inn(q[0], q[1], BW, BH) && !p.cut?.includes(i)) || p.ask > 0 && !p.cut && inn(212, 846, 226, 42)); return s.ph !== 'reveal'; },
    ahead, done: s => s.over, rank: order, champs: s => [order(s)[0]], place: (p, s) => order(s).indexOf(p) + 1, title: s => { const w = order(s)[0], F = folks(s); return !s.N && F.length === 1 ? `${F[0].right} right before the end` : w.nm + ' passes. The rest: see Dr. Grim'; }, res: p => `${p.right} of ${p.asked} right, ${p.score}`, hud: p => p.score, ready: p => p.ans === null,
    stat: (p, s) => (seat(s, p), s.ph === 'setup') ? 'Grim Rounds' : `${p.gh ? 'Ghost' : p.hp + (p.hp === 1 ? ' life' : ' lives')}, ${p.score} points`, end: (p, s) => `${p.right} of ${p.asked} right`,
    // For every phone: the question without its answer, and the answer once the big screen shows it
    pub(s) {
      if (s.ph === 'setup') { const [a, b] = count(s.ex); return { h: 'setup', x: s.ex, t: s.ti, n: s.n0, c: s.cp, k: s.mn, u: a, z: b, m: box.m.length }; } const o = folks(s).length; if (s.ph === 'intro' || s.ph === 'final') return { h: s.ph, o }; const q = s.q, t = T(s), show = s.ph !== 'ask' && (s.ph !== 'reveal' || t > .95);
      return { h: s.ph === 'reveal' && !show ? 'roll' : s.ph, e: s.id, o, i: s.n, N: s.N, q: [Q.parts[q.s], q.t, q.q, q.a, q.pic || 0], b: s.blue ? 1 : 0, w: twice(s), T: Math.round(s.T * 10) / 10, ...(s.ph === 'ask' ? { l: min(Math.round(s.T * 10) / 10, ceil(max(0, s.T - t) / 4) * 4) } : {}), ...(show ? { r: q.r, y: q.why, d: s.dead.length } : {}), ...(s.ph === 'doom' ? { k: D.traps[s.trap].n, c: s.cause } : {}), ...(s.ph === 'why' ? { f: s.fin ? 1 : 0, p: s.picker?.pick ? s.picker.nm : 0 } : {}) };
    },
    own(p, s) { seat(s, p); const t = T(s), show = s.ph === 'doom' || s.ph === 'why' || s.ph === 'final' || s.ph === 'reveal' && t > .95; return [p.hp, p.gh ? 1 : 0, p.score, p.streak, p.ask, p.ans === null ? -1 : p.ans, p.cut || 0, show ? p.ok : -1, show ? p.pts || 0 : 0, show && p.gain || 0, p.nx ? 1 : 0, p.pick ? p.pick.map(k => D.traps[k].n) : 0, p.right, s.rk ? s.rk.indexOf(p) + 1 : 0, p.how.length, s.ph === 'doom' && s.dead.includes(p) || s.ph === 'final' ? p.how[p.how.length - 1] && D.traps[p.how[p.how.length - 1]].n || 0 : 0]; }
  };
  return { grim };
};
