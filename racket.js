// The phone as a tennis racket: finds swings in the motion sensor, and how hard and which way they went.
// Hold it like a racket handle. The top edge is the racket head. No camera is used.
const Racket = ({ root, fx, wake, calm, get, set, out, look }) => {
  const D = Math.PI / 180, INK = '#1d1a16', SUN = '#ffc917', TAU = Math.PI * 2, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), hyp = Math.hypot, now = () => performance.now(), wrap = a => ((a + 180) % 360 + 360) % 360 - 180;
  let mode = '', page = 'start', note = '', hand = get('ca-hand') === '-1' ? -1 : 1, ref = +get('ca-swing') || 0, tests = [], n = 0, st = { o: [] }, glow = 0, whip = 0, last = '', won = 0;

  const css = document.createElement('style'); css.textContent = `
#rkt{flex:1;min-height:0;display:grid;grid-template-rows:minmax(0,1fr) auto;gap:10px;padding:0 10px 12px;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}#rkt[hidden],#rkt [hidden]{display:none!important}
#rkt .pad{position:relative;border-radius:26px;background:#0000002b;overflow:hidden;min-height:0;touch-action:none}#rkt .pad canvas{position:absolute;inset:0;width:100%;height:100%}#rkt .bar{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:10px}
#rkt button{min-height:56px;padding:8px 10px;font:inherit;font-weight:800;font-size:17px;border:0;border-radius:18px;background:#fff;color:${INK};touch-action:manipulation}#rkt button.main{background:${INK};color:#fff}#rkt button:active{transform:translateY(2px)}#rkt button:focus-visible{outline:4px solid ${INK};outline-offset:2px}#rkt button[aria-pressed=true]{box-shadow:0 0 0 4px ${INK}}
#rkt .set{grid-row:1/-1;overflow:auto;touch-action:pan-y;display:grid;align-content:safe center;gap:12px;max-width:440px;width:100%;margin:0 auto;padding:4px;box-sizing:border-box;text-align:center}#rkt .set h2{margin:0;font-size:28px;line-height:1.12;text-wrap:balance}#rkt .set p{margin:0;font-size:17px;line-height:1.4}#rkt .set svg{width:min(100%,230px);max-height:30vh;margin:0 auto;display:block}
#rkt .two{display:grid;grid-template-columns:1fr 1fr;gap:10px}#rkt .tap{min-height:58vh;display:grid;place-items:center;align-content:center;gap:16px;border-radius:26px;background:#0000002b;padding:20px;touch-action:none}#rkt .pips{display:flex;gap:12px;justify-content:center}#rkt .pips i{width:58px;height:58px;border-radius:50%;background:#00000030;display:grid;place-items:center;font:400 20px/1 "Lilita One",Figtree,sans-serif;font-style:normal}#rkt .pips i.on{background:#d6f04a;color:${INK};box-shadow:0 0 0 4px ${INK}}
@media(orientation:landscape){#rkt{grid-template-rows:none;grid-template-columns:minmax(0,1fr) 130px}#rkt .bar{grid-auto-flow:row;grid-auto-rows:1fr}#rkt .set{grid-column:1/-1;max-width:620px}#rkt .set svg{max-height:26vh}#rkt .tap{min-height:46vh}}`;
  document.head.append(css);
  root.innerHTML = '<div class="pad"><canvas></canvas></div><div class="bar"><button data-b="lob">Lob</button><button data-b="drop">Drop shot</button><button data-b="mid">Recentre</button><button data-b="setup">Setup</button></div><div class="set" hidden></div>';
  const pad = root.querySelector('.pad'), cv = pad.querySelector('canvas'), bar = root.querySelector('.bar'), panel = root.querySelector('.set');

  /* ---------- the motion sensor ---------- */
  // h is where the racket head points, in the room: x right, y ahead, z up. How fast it sweeps round is the swing.
  const M = { t: 0, on: false, h: null, w: 0, yaw: 0, pit: 0, roll: 0, y0: 0, set: 0, armed: 1, go: 0, from: null, peak: 0, ang: 0, slow: 0, fired: 0, sent: 0 };
  function sensor(e) {
    if (typeof e.beta !== 'number' || typeof e.gamma !== 'number') return; const t = e.timeStamp > 1 ? e.timeStamp : now(), dt = clamp((t - M.t) / 1000, .004, .1), first = !M.t; if (t <= M.t) return; M.t = t;
    const a = (e.alpha || 0) * D, b = e.beta * D, g = e.gamma * D, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), cg = Math.cos(g), sg = Math.sin(g), h = [-sa * cb, ca * cb, sb], face = [ca * sg + sa * sb * cg, sa * sg - ca * sb * cg, cb * cg];
    M.pit = Math.asin(clamp(h[2], -1, 1)) / D; if (Math.abs(M.pit) < 80) M.yaw = Math.atan2(h[0], h[1]) / D; if (!M.set) M.y0 = M.yaw;
    { const y = Math.atan2(h[0], h[1]), side = [Math.cos(y), -Math.sin(y), 0], up = [side[1] * h[2], -side[0] * h[2], side[0] * h[1] - side[1] * h[0]].map((v, i) => i === 0 ? side[1] * h[2] - side[2] * h[1] : i === 1 ? side[2] * h[0] - side[0] * h[2] : v); M.roll = Math.atan2(face[0] * side[0] + face[1] * side[1], face[0] * up[0] + face[1] * up[1] + face[2] * up[2]); }
    const old = M.h; M.h = h; if (first || !old) return; const d = Math.acos(clamp(h[0] * old[0] + h[1] * old[1] + h[2] * old[2], -1, 1)) / D, w = d / dt; M.w += (w - M.w) * Math.min(1, dt * 45);
    // The straight-ahead direction follows a resting hand slowly, which quietly undoes drift
    if (M.w < 40 && page === 'play') M.y0 = wrap(M.y0 + wrap(M.yaw - M.y0) * Math.min(1, dt * .12));
    const tms = now();
    if (M.w < 140) { M.slow += dt; if (M.slow > .035) M.armed = 1; } else M.slow = 0;
    // Taking the racket back and then hitting is two moves: a clear change of direction always counts as a new swing
    const mv = M.dir ? h.reduce((q, v, i) => q + (v - old[i]) * M.dir[i], 0) / (d * D || 1) : 0; if (M.dir && w > 60 && mv < -.35) { M.armed = 1; M.dir = null; M.fired = Math.min(M.fired, tms - 211); M.w = Math.min(M.w, w); }
    if (!M.go) { if (M.armed && M.w > 250 && tms - M.fired > 210) { M.go = tms; M.from = old; M.peak = M.w; M.ang = 0; } }
    if (M.go) {
      M.peak = Math.max(M.peak, M.w, w * .85); M.ang += d; if (M.w < 120 && M.ang < 20) M.go = 0;
      else if (M.ang > 20 && (M.w < M.peak * .82 || tms - M.go > 70)) { const v = h.map((q, i) => q - M.from[i]), y = M.y0 * D, right = v[0] * Math.cos(y) - v[1] * Math.sin(y), l = hyp(...v) || 1; M.go = 0; M.armed = 0; M.slow = 0; M.fired = tms; M.dir = v.map(q => q / l); swung(M.peak, v[2] / l, right / l); }
    }
    if (tms - M.sent > (self.NO_TILT ? 60 : 28) && page !== 'start') { M.sent = tms; out.pose(Math.round(clamp(wrap(M.yaw - M.y0) / 180, -1, 1) * 500) / 500, Math.round(clamp(M.pit / 90, -1, 1) * 500) / 500, Math.round(M.roll * 50) / 50); }
  }
  function swung(peak, lift, dir) {
    if (page === 'test') { tests.push(peak); fx('swing', 1); fx('smack', .8 + clamp(peak / 1400, 0, .4)); whip = 1; if (tests.length < 3) return go('test'); const m = [...tests].sort((a, b) => a - b)[1]; ref = clamp(m, 380, 1500); set('ca-swing', String(Math.round(ref))); fx('ready'); return go('ok'); }
    if (page !== 'play') return; // your own strong swing counts as 82 out of 100, so gentle and hard are both in reach
    send(clamp(.12 + (peak - 230) / Math.max(160, (ref || 700) - 230) * .7, .1, 1), lift, dir, 0);
  }
  function send(pw, lift, dir, touch) { n++; whip = 1; fx('swing', .8 + pw * .5); out.swing([n, Math.round(pw * 100) / 100, Math.round(lift * 100) / 100, Math.round(dir * 100) / 100, touch]); spin(); }
  // Must be called straight from a tap: iPhones only show the permission question then.
  async function ask() {
    if (self.NO_TILT) return 'here'; if (!isSecureContext) return 'secure'; const E = self.DeviceOrientationEvent; if (!E) return 'none';
    if (typeof E.requestPermission === 'function') { let r; try { r = await E.requestPermission(); } catch { r = 'denied'; } if (r !== 'granted') return 'denied'; }
    if (!M.on) { M.on = true; addEventListener('deviceorientation', sensor); } for (let i = 0; i < 30 && !M.t; i++) await new Promise(r => setTimeout(r, 50)); return M.t ? 'ok' : 'none';
  }
  const WHY = { here: 'Swinging only works on the website version, so here you swipe instead.', none: 'This phone isn’t sharing its motion sensor, so you’re set to swiping.', secure: 'Swinging needs a secure (https) address, so you’re set to swiping.', denied: 'Motion access is off, so you’re set to swiping. To turn it on, close this page, open it again and choose Allow.' };

  /* ---------- pages ---------- */
  const PIC = `<svg viewBox="0 0 260 170" aria-hidden="true"><path d="M28 138 A112 112 0 0 1 206 44" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" stroke-dasharray="2 21"/><path d="M196 22 L232 40 L202 66 Z" fill="#fff" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><g transform="rotate(28 120 120)"><rect x="92" y="42" width="58" height="108" rx="14" fill="${INK}"/><rect x="99" y="50" width="44" height="92" rx="8" fill="#5ab4ff"/><ellipse cx="121" cy="84" rx="16" ry="20" fill="none" stroke="#fff" stroke-width="5"/><path d="M121 104 V130" stroke="#fff" stroke-width="7" stroke-linecap="round"/></g><circle cx="222" cy="112" r="20" fill="#d6f04a" stroke="${INK}" stroke-width="5"/><path d="M207 100 Q222 112 208 125 M237 100 Q222 112 236 125" fill="none" stroke="#fff" stroke-width="4"/></svg>`;
  const b = (k, t, m) => `<button data-b="${k}"${m ? ' class="main"' : ''}>${t}</button>`, ready = () => page === 'play' ? mode === 'motion' ? 1 : 2 : 0;
  function go(p) {
    page = p; const play = p === 'play'; pad.hidden = bar.hidden = !play; panel.hidden = play; for (const q of bar.children) q.hidden = mode === 'motion' ? /lob|drop/.test(q.dataset.b) : q.dataset.b === 'mid'; out.state(ready(), hand); if (play) return spin();
    panel.innerHTML = p === 'start' ? `${PIC}<h2>Your phone is the racket</h2><p>Hold it tight like a racket handle, and make sure there’s space around you.</p><div class="two"><button data-b="right" aria-pressed="${hand > 0}">Right hand</button><button data-b="left" aria-pressed="${hand < 0}">Left hand</button></div>${self.NO_TILT ? '' : b('motion', 'Turn on swinging', 1)}${b('touch', self.NO_TILT ? 'Start, swipe to swing' : 'Swipe on the screen instead', self.NO_TILT)}${b('look', 'Choose your look')}`
      : p === 'wait' ? '<h2>One moment…</h2><p>If your phone asks about motion, choose Allow.</p>'
      : p === 'aim' ? `<div class="tap" data-b="aimed">${PIC}<h2>Point the top of your phone at the big screen</h2><p>Then tap here.</p></div>${ref ? b('again', 'Measure my swing again') : ''}`
      : p === 'test' ? `<div class="tap"><h2>${tests.length ? tests.length === 1 ? 'Nice! Again' : 'One more' : 'Now swing it three times'}</h2><p>Swing like you’re hitting a good shot. This teaches the game how strong you are.</p><div class="pips">${[0, 1, 2].map(i => `<i${i < tests.length ? ' class="on"' : ''}>${i + 1}</i>`).join('')}</div></div>${b('skip', 'Skip')}`
      : p === 'ok' ? `<h2>Racket ready!</h2><p>Your player runs to the ball on their own. Swing when the ring closes. A bit early goes one way, a bit late goes the other.</p><p>Swing upward for a lob. When it’s your serve, swing once to toss the ball and again to hit it.</p>${Buzz.ios ? '<p>Keep your thumb on the racket picture to feel the ball.</p>' : ''}${b('play', 'Play', 1)}`
      : p === 'why' ? `<h2>Swipe to swing</h2><p>${note}</p><p>Swipe the way you want the ball to go. Faster swipes hit harder. Tap for a gentle shot.</p>${b('play', 'Got it', 1)}`
      : `<h2>Racket setup</h2>${mode === 'motion' ? b('aim', 'Set up my swing again') + b('touch', 'Swipe on the screen instead') : self.NO_TILT ? '' : b('motion', 'Swing the phone')}<div class="two"><button data-b="right" aria-pressed="${hand > 0}">Right hand</button><button data-b="left" aria-pressed="${hand < 0}">Left hand</button></div>${b('look', 'Change your look')}${b('play', 'Back to the game', 1)}`;
  }
  let lock = 0; panel.addEventListener('pointerdown', e => { if (e.target.closest('.tap')?.dataset.b !== 'aimed') return; e.preventDefault(); wake(); if (now() < lock) return; lock = now() + 400; M.y0 = M.yaw; M.set = 1; fx('ready'); tests = []; go(ref ? 'play' : 'test'); });
  root.addEventListener('click', async e => {
    const k = e.target.closest('button[data-b]')?.dataset.b; if (!k) return; wake();
    if (k === 'motion') { const p = ask(); go('wait'); const r = await p; if (r === 'ok') { mode = 'motion'; go('aim'); } else { mode = 'touch'; note = WHY[r]; go('why'); } }
    else if (k === 'touch') { mode = 'touch'; note = ''; go(page === 'setup' ? 'play' : 'why'); } else if (k === 'right' || k === 'left') { hand = k === 'left' ? -1 : 1; set('ca-hand', String(hand)); fx('click'); go(page); }
    else if (k === 'again') { M.y0 = M.yaw; M.set = 1; tests = []; go('test'); } else if (k === 'skip') { ref ||= 700; go('ok'); } else if (k === 'look') look(); else if (k === 'mid') { M.y0 = M.yaw; fx('ready'); }
    else if (k === 'lob') send(.6, 1, 0, 1); else if (k === 'drop') send(.4, -1, 0, 1); else if (k === 'setup') go(mode ? 'setup' : 'start'); else go(k);
  });

  /* ---------- swiping, for phones without the sensor ---------- */
  const F = new Map(); pad.addEventListener('pointerdown', e => { if (!Buzz.ios) e.preventDefault(); wake(); try { pad.setPointerCapture(e.pointerId); } catch {} F.set(e.pointerId, { x: e.clientX, y: e.clientY, t: now(), L: [[now(), e.clientX, e.clientY]], done: 0 }); });
  pad.addEventListener('pointermove', e => { const f = F.get(e.pointerId); if (!f || f.done || mode === 'motion') return; const t = now(); f.L.push([t, e.clientX, e.clientY]); while (f.L.length > 2 && t - f.L[0][0] > 70) f.L.shift(); const q = f.L[0], dx = e.clientX - q[1], dy = e.clientY - q[2], l = hyp(dx, dy), v = l / Math.max(12, t - q[0]) * 1000; if (l > 34 && v > 420) { f.done = 1; send(clamp(.3 + (v - 420) / 2200, .3, 1), dy > l * .8 ? -1 : 0, clamp(dx / l * 1.15, -1, 1), 1); } });
  const end = e => { const f = F.get(e.pointerId); F.delete(e.pointerId); if (!f || f.done || mode === 'motion' || e.type !== 'pointerup') return; const dx = e.clientX - f.x, dy = e.clientY - f.y, l = hyp(dx, dy), t = now() - f.t; if (l > 34 && t < 900) send(.36, dy > l * .8 ? -1 : 0, clamp(dx / l * 1.15, -1, 1), 1); else if (t < 260) send(.45, 0, 0, 1); }; // a slow swipe is a gentle shot pad.addEventListener('pointerup', end); pad.addEventListener('pointercancel', end);
  Buzz.rest(pad); if (!Buzz.ios) for (const t of ['touchstart', 'touchmove']) pad.addEventListener(t, e => e.preventDefault(), { passive: false });

  /* ---------- the racket picture ---------- */
  const word = (c, t, x, y, z, col) => { c.font = z + 'px "Lilita One",Figtree,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = z * .22; c.strokeStyle = INK; c.strokeText(t, x, y); c.fillStyle = col; c.fillText(t, x, y); };
  let raf = 0, lf = 0; const spin = () => { if (!raf) { lf = now(); raf = requestAnimationFrame(frame); } };
  function frame() {
    raf = 0; if (root.hidden || page !== 'play') return; raf = requestAnimationFrame(frame); const t = now(), dt = Math.min(.1, (t - lf) / 1000); lf = t; glow = Math.max(0, glow - dt * 2.2); whip = Math.max(0, whip - dt * 3.5); won = Math.max(0, won - dt * .8);
    const r = Math.min(2, devicePixelRatio || 1), w = pad.clientWidth, h = pad.clientHeight; if (!w || !h) return; if (cv.width !== Math.round(w * r) || cv.height !== Math.round(h * r)) { cv.width = Math.round(w * r); cv.height = Math.round(h * r); } const c = cv.getContext('2d'), o = st.o || []; c.setTransform(r, 0, 0, r, 0, 0); c.clearRect(0, 0, w, h);
    if (glow > 0) { c.fillStyle = last === 'fire' ? `rgba(255,150,40,${glow * .7})` : last === 'sweet' ? `rgba(255,232,110,${glow * .7})` : `rgba(255,255,255,${glow * .5})`; c.fillRect(0, 0, w, h); }
    const k = Math.min(w / 260, h / 470), sway = calm ? 0 : Math.sin(whip * Math.PI) * -.28 + Math.sin(t / 900) * .015; c.save(); c.translate(w / 2, h * .5 + 170 * k); c.rotate(sway); c.scale(k, k); c.lineJoin = c.lineCap = 'round';
    const jk = getComputedStyle(document.getElementById('pad')).getPropertyValue('--c') || SUN, full = o[2] >= 3; if (full) { c.fillStyle = `rgba(255,190,60,${calm ? .5 : .4 + Math.sin(t / 110) * .2})`; c.beginPath(); c.ellipse(0, -250, 112, 134, 0, 0, TAU); c.fill(); }
    c.strokeStyle = INK; c.lineWidth = 30; c.beginPath(); c.moveTo(-34, -146); c.lineTo(0, -78); c.lineTo(34, -146); c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = 17; c.stroke(); c.strokeStyle = INK; c.lineWidth = 46; c.beginPath(); c.moveTo(0, -66); c.lineTo(0, 44); c.stroke(); c.strokeStyle = '#3d4657'; c.lineWidth = 34; c.stroke(); c.strokeStyle = '#ffffff55'; c.lineWidth = 5; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(-14, -48 + i * 17); c.lineTo(14, -58 + i * 17); c.stroke(); }
    c.save(); c.beginPath(); c.ellipse(0, -250, 84, 106, 0, 0, TAU); c.fillStyle = '#ffffff30'; c.fill(); c.clip(); c.strokeStyle = '#ffffff'; c.lineWidth = 3; for (let i = -5; i < 6; i++) { const q = glow * Math.sin(t / 22 + i) * 4; c.beginPath(); c.moveTo(i * 17 + q, -370); c.lineTo(i * 17 + q, -130); c.moveTo(-100, -250 + i * 21 + q); c.lineTo(100, -250 + i * 21 + q); c.stroke(); } c.restore();
    c.lineWidth = 32; c.strokeStyle = INK; c.beginPath(); c.ellipse(0, -250, 93, 115, 0, 0, TAU); c.stroke(); c.lineWidth = 20; c.strokeStyle = jk; c.stroke(); c.lineWidth = 5; c.strokeStyle = '#ffffff90'; c.beginPath(); c.ellipse(0, -250, 96, 118, 0, 3.5, 4.5); c.stroke();
    if (glow > .55 && last) { c.fillStyle = '#d6f04a'; c.strokeStyle = INK; c.lineWidth = 6; c.beginPath(); c.arc(0, -250, 34 * glow + 8, 0, TAU); c.fill(); c.stroke(); } c.restore();
    for (let i = 0; i < 3; i++) { c.beginPath(); for (let j = 0; j < 10; j++) { const a = -Math.PI / 2 + j * Math.PI / 5, q = j % 2 ? 8 : 16; c.lineTo(28 + i * 38 + Math.cos(a) * q, 30 + Math.sin(a) * q); } c.closePath(); c.lineWidth = 5; c.strokeStyle = INK; c.stroke(); c.fillStyle = i < (o[2] || 0) ? SUN : '#ffffff50'; c.fill(); }
    const say = won > 0 ? ['Your point!', '#d6f04a'] : o[3] === 1 ? [mode === 'motion' ? 'Swing to toss' : 'Swipe to toss', '#fff'] : o[3] === 2 ? ['Now hit it!', '#d6f04a'] : full ? ['Swing hard!', SUN] : glow > .2 ? [last === 'fire' ? 'Sunny smash!' : last === 'sweet' ? 'Perfect!' : last === 'good' ? 'Good hit' : 'Hit', '#fff'] : null; if (say) word(c, say[0], w / 2, h - 36, 32, say[1]);
  }
  go('start');
  return { hand: () => hand, get mode() { return mode; }, back() { go(mode ? page === 'play' ? 'play' : page : 'start'); },
    // o = what the big screen says: [hits, how good, stars, serving, points won, points lost, on fire]
    update(o, on) { if (Array.isArray(o)) { const p = st.o; if (p.length) { if (o[0] > p[0]) { last = o[6] ? 'fire' : o[1] === 2 ? 'sweet' : o[1] ? 'good' : 'hit'; glow = 1; fx(o[6] ? 'blaze' : o[1] === 2 ? 'sweet' : 'smack'); Buzz.hit(o[6] ? [60, 30, 110] : o[1] === 2 ? 70 : 40, o[6] ? 3 : o[1] === 2 ? 2 : 1); } if (o[4] > p[4]) { won = 1; fx('ding'); } if (o[3] === 2 && p[3] !== 2) fx('toss'); if (o[2] === 3 && p[2] < 3) fx('gold'); } st.o = o; } else st.o = []; if (page === 'play') spin(); },
    stop() { F.clear(); } };
};
