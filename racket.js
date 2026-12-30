// The phone as a tennis racket, or as a bat in Bonk Boxing: reads each swing from the motion sensors: how hard, which side, where to, and how it brushes the ball.
// Hold it like a racket handle. The top edge is the racket head. No camera is used.
const Racket = ({ root, fx, wake, calm, get, set, out, look }) => {
  const D = Math.PI / 180, INK = '#1d1a16', SUN = '#ffc917', TAU = Math.PI * 2, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), hyp = Math.hypot, now = () => performance.now(), wrap = a => ((a + 180) % 360 + 360) % 360 - 180;
  // What your own swing is like, forehand (f) and backhand (b): speed, where the racket points at its fastest, how much it rises, how open the face is
  const BASE = { r: 700, y: 0, l: .15, o: 0 }, load = () => { try { const c = JSON.parse(get('ca-swing2')); if ([c.f, c.b].every(q => ['r', 'y', 'l', 'o'].every(k => Number.isFinite(q[k])))) return c; } catch {} return null; }, keep = () => set('ca-swing2', JSON.stringify(cal));
  let mode = '', page = 'start', note = '', hand = get('ca-hand') === '-1' ? -1 : 1, cal = load(), tests = [], odd = 0, n = 0, st = { o: [] }, glow = 0, whip = 0, last = '', won = 0, bat = 0, guard = 0, up = 0, told = 0, here = 0, jolt = 0, turned = 0;

  const css = document.createElement('style'); css.textContent = `
#rkt{flex:1;min-height:0;display:grid;grid-template-rows:minmax(0,1fr) auto;gap:10px;padding:0 10px 12px;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}#rkt[hidden],#rkt [hidden]{display:none!important}
#rkt .pad{position:relative;border-radius:26px;background:#0000002b;overflow:hidden;min-height:0;touch-action:none}#rkt .pad canvas{position:absolute;inset:0;width:100%;height:100%}#rkt .bar{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:10px}
#rkt button{min-height:56px;padding:8px 10px;font:inherit;font-weight:800;font-size:17px;border:0;border-radius:18px;background:#fff;color:${INK};touch-action:manipulation}#rkt button.main{background:${INK};color:#fff}#rkt button:active{transform:translateY(2px)}#rkt button:focus-visible{outline:4px solid ${INK};outline-offset:2px}#rkt button[aria-pressed=true]{box-shadow:0 0 0 4px ${INK}}
#rkt .set{grid-row:1/-1;overflow:auto;touch-action:pan-y;display:grid;align-content:safe center;gap:12px;max-width:440px;width:100%;margin:0 auto;padding:4px;box-sizing:border-box;text-align:center}#rkt .set h2{margin:0;font-size:28px;line-height:1.12;text-wrap:balance}#rkt .set p{margin:0;font-size:17px;line-height:1.4}#rkt .set svg{width:min(100%,230px);max-height:30vh;margin:0 auto;display:block}
#rkt .two{display:grid;grid-template-columns:1fr 1fr;gap:10px}#rkt .tap{min-height:58vh;display:grid;place-items:center;align-content:center;gap:16px;border-radius:26px;background:#0000002b;padding:20px;touch-action:none}#rkt .pips{display:flex;gap:12px;justify-content:center}#rkt .pips i{width:58px;height:58px;border-radius:50%;background:#00000030;display:grid;place-items:center;font:400 20px/1 "Lilita One",Figtree,sans-serif;font-style:normal}#rkt .pips i.on{background:#d6f04a;color:${INK};box-shadow:0 0 0 4px ${INK}}
@media(orientation:landscape){#rkt{grid-template-rows:none;grid-template-columns:minmax(0,1fr) 130px}#rkt .bar{grid-auto-flow:row;grid-auto-rows:1fr}#rkt .set{grid-column:1/-1;max-width:620px}#rkt .set svg{max-height:26vh}#rkt .tap{min-height:46vh}}`;
  document.head.append(css);
  root.innerHTML = '<div class="pad"><canvas></canvas></div><div class="bar"><button data-b="lob">Lob</button><button data-b="drop">Drop shot</button><button data-b="block" class="main">Hold to block</button><button data-b="mid">Recentre</button><button data-b="setup">Setup</button></div><div class="set" hidden></div>';
  const pad = root.querySelector('.pad'), cv = pad.querySelector('canvas'), bar = root.querySelector('.bar'), panel = root.querySelector('.set');

  /* ---------- the motion sensor ---------- */
  // h is where the racket head points, in the room: x right, y ahead, z up. How fast it sweeps round is the swing.
  const M = { t: 0, on: false, h: null, w: 0, yaw: 0, pit: 0, roll: 0, y0: 0, z0: 0, set: 0, armed: 1, go: 0, peak: 0, pk: null, ang: 0, slow: 0, fired: 0, sent: 0 }, dot = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2];
  const centre = () => { M.y0 = M.z0 = M.yaw; M.set = 1; };
  // The gyroscope gives a much cleaner speed than comparing angles. Phones disagree on which axis is which, so it is checked against the angles first, and left out if it never fits.
  const Y = { L: [], a: 0, b: 0, n: 0, use: 0 };
  // Knocked down in Bonk Boxing: any brisk shaking counts, small and quick or big and wide
  const isDown = () => bat && here && page === 'play' && st.o[3] === 3, shook = () => { const t = now(); turned = 0; if (t - jolt < 110) return; jolt = t; send(.3, 0, 1, 0); };
  function gyro(e) { const q = e.acceleration; if (q && isDown() && hyp(q.x || 0, q.y || 0, q.z || 0) > 8) shook(); const r = e.rotationRate; if (!r || typeof r.alpha !== 'number' || typeof r.beta !== 'number' || typeof r.gamma !== 'number') return; Y.L.push([r.alpha, r.beta, r.gamma]); if (Y.L.length > 8) Y.L.shift(); }
  function speed(R, old, dt, w) { // R: the phone's own x, y and z axes in the room. Turning speed round x and z sweeps the racket head, y only rolls the handle
    const L = Y.L; Y.L = []; if (!L.length) return w; const m = [0, 1, 2].map(i => L.reduce((q, v) => q + v[i], 0) / L.length), t = [[1, 2], [2, 0], [0, 1]].map(([i, j]) => (dot(old[j], R[i]) - dot(old[i], R[j])) / 2 / dt / D), l = hyp(...t);
    if (l > 60 && l < 900) { const f = .96; Y.a = Y.a * f + hyp(t[0] - m[1], t[1] - m[2], t[2] - m[0]) / l; Y.b = Y.b * f + hyp(t[0] - m[0], t[1] - m[1], t[2] - m[2]) / l; Y.n = Y.n * f + 1; if (Y.n > 6) { const lo = Math.min(Y.a, Y.b) / Y.n; Y.use = lo < .45 ? Y.a <= Y.b ? 1 : 2 : 0; } }
    return !Y.use ? w : Math.max(...L.map(v => Y.use === 1 ? hyp(v[1], v[0]) : hyp(v[0], v[2])));
  }
  function sensor(e) {
    if (typeof e.beta !== 'number' || typeof e.gamma !== 'number') return; const t = e.timeStamp > 1 ? e.timeStamp : now(), dt = clamp((t - M.t) / 1000, .004, .1), first = !M.t; if (t <= M.t) return; M.t = t;
    const a = (e.alpha || 0) * D, b = e.beta * D, g = e.gamma * D, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), cg = Math.cos(g), sg = Math.sin(g), h = [-sa * cb, ca * cb, sb], face = [ca * sg + sa * sb * cg, sa * sg - ca * sb * cg, cb * cg], edge = [h[1] * face[2] - h[2] * face[1], h[2] * face[0] - h[0] * face[2], h[0] * face[1] - h[1] * face[0]], ax = [edge, h, face];
    M.pit = Math.asin(clamp(h[2], -1, 1)) / D; if (Math.abs(M.pit) < 80) M.yaw = Math.atan2(h[0], h[1]) / D; if (!M.set) M.y0 = M.z0 = M.yaw;
    { const y = Math.atan2(h[0], h[1]), side = [Math.cos(y), -Math.sin(y), 0], up = [side[1] * h[2], -side[0] * h[2], side[0] * h[1] - side[1] * h[0]]; M.roll = Math.atan2(dot(face, side), dot(face, up)); }
    const old = M.h, was = M.ax; M.h = h; M.ax = ax; if (first || !old) return; const d = Math.acos(clamp(dot(h, old), -1, 1)) / D, w = speed(ax, was, dt, d / dt); M.w += (w - M.w) * Math.min(1, dt * (Y.use ? 75 : 45));
    if (isDown()) { turned = M.w > 70 ? turned + d : turned * .9; if (turned > 40) shook(); }
    if (bat && here && page === 'play') { const high = M.pit > (guard ? 36 : 50) && M.w < (guard ? 260 : 120); up = high ? up + dt : 0; if (!!guard !== (guard ? high : up > .07)) shield(!guard); } // the bat held up straight and still is a block
    // The straight-ahead direction follows a resting hand slowly, which quietly undoes drift in the picture. Aiming keeps its own, fixed one.
    if (M.w < 40 && page === 'play') M.y0 = wrap(M.y0 + wrap(M.yaw - M.y0) * Math.min(1, dt * .12));
    const tms = now(), v = h.map((q, i) => q - old[i]), vl = hyp(...v) || 1;
    if (M.w < 140) { M.slow += dt; if (M.slow > .035) M.armed = 1; } else M.slow = 0;
    // Taking the racket back and then hitting is two moves: a clear change of direction always counts as a new swing
    if (M.dir && w > 60 && dot(v, M.dir) / vl < -.35) { M.armed = 1; M.dir = null; M.fired = Math.min(M.fired, tms - 211); M.w = Math.min(M.w, w); }
    const easy = page === 'play' && st.o[3] === 1; // lifting the ball for a serve is a small move
    if (!M.go && M.armed && M.w > (easy ? 170 : 250) && tms - M.fired > 210) { M.go = tms; M.from = old; M.peak = 0; M.pk = null; M.ang = 0; M.H = M.last ? [M.last] : []; }
    M.last = { w, t: tms, yaw: M.yaw }; if (M.go) M.H.push(M.last);
    if (M.go) {
      const f = Math.max(M.w, w * .85); if (f >= M.peak) { M.peak = f; M.pk = { t: tms, h, old, face, yaw: M.yaw, pit: M.pit }; } M.ang += d; if (M.w < 120 && M.ang < 20) M.go = 0;
      else if (M.ang > (easy ? 12 : 20) && (M.w < M.peak * .82 || tms - M.go > 110)) { M.go = 0; M.armed = 0; M.slow = 0; M.fired = tms; const q = h.map((x, i) => x - M.from[i]), l = hyp(...q) || 1; M.dir = q.map(x => x / l); swung(read(M.pk, M.dir, tms)); }
    }
    if (tms - M.sent > (self.NO_TILT ? 60 : 28) && page !== 'start') { M.sent = tms; out.pose(Math.round(clamp(wrap(M.yaw - M.y0) / 180, -1, 1) * 500) / 500, Math.round(clamp(M.pit / 90, -1, 1) * 500) / 500, Math.round(M.roll * 50) / 50); }
  }
  // Phones only report some 60 times a second, and a hard swing covers 15 degrees in between. A curve through the speeds finds the true peak.
  function top(H) {
    let i = 0; H.forEach((q, j) => { if (q.w > H[i].w) i = j; }); let a = 0, b = 0; const L = []; for (let j = -2; j < 3; j++) if (H[i + j]) L.push([j, H[i + j].w]); let u = 0;
    if (L.length > 2) { const S = k => L.reduce((q, [x]) => q + x ** k, 0), V = k => L.reduce((q, [x, y]) => q + y * x ** k, 0), m = [[S(4), S(3), S(2), V(2)], [S(3), S(2), S(1), V(1)], [S(2), S(1), S(0), V(0)]]; for (let r = 0; r < 3; r++) for (let q = 0; q < 3; q++) if (q !== r) { const f = m[q][r] / (m[r][r] || 1e-9); for (let k = 0; k < 4; k++) m[q][k] -= f * m[r][k]; } a = m[0][3] / m[0][0]; b = m[1][3] / m[1][1]; if (a < 0) u = clamp(-b / 2 / a, -1.5, 1.5); }
    const x = clamp(i + u, 0, H.length - 1), j = Math.min(H.length - 2, Math.floor(x)), f = x - j; return H[j + 1] && j >= 0 ? { yaw: H[j].yaw + wrap(H[j + 1].yaw - H[j].yaw) * f, t: H[j].t + (H[j + 1].t - H[j].t) * f } : H[i];
  }
  // The moment the racket is fastest is the moment it meets the ball. Everything about the shot is read there.
  function read(k, way, t) {
    const p = top(M.H); let v = k.h.map((q, i) => q - k.old[i]); const l = hyp(...v); v = l > .004 ? v.map((q, i) => q / l * .6 + way[i] * .4) : way; const m = hyp(...v) || 1; v = v.map(q => q / m);
    const y = k.yaw * D, z = M.z0 * D, right = v[0] * Math.cos(z) - v[1] * Math.sin(z), round = v[0] * Math.cos(y) - v[1] * Math.sin(y), tall = clamp((Math.abs(k.pit) - 45) / 30, 0, 1); // held upright, only left and right in the room make sense
    let n = k.face, c = dot(n, v); if (c < 0) { n = n.map(q => -q); c = -c; } return { peak: M.peak, lift: v[2], dir: round + (right - round) * tall, right, tall, yaw: wrap(p.yaw - M.z0), open: Math.asin(clamp(n[2], -1, 1)) / D, flat: clamp((c - .4) / .4, 0, 1), age: (t - p.t) / 1000 };
  }
  const shield = v => { guard = v ? 1 : 0; out.guard(guard); if (v) { fx('click'); Buzz.hit(20, 1); } spin(); };
  const mid = (L, k) => L.map(q => q[k]).sort((a, b) => a - b)[L.length >> 1];
  function swung(q) {
    if (!here || isDown()) return; // another page is open, or this is shaking to get up
    const side = q.dir * hand < 0 ? 'f' : 'b';
    if (page === 'test') {
      if (Math.abs(q.dir) < .3 || side !== (tests.length < 3 ? 'f' : 'b')) { if (++odd > 3) { odd = 0; note = tests.length < 3 ? hand > 0 ? 'Forehand goes from right to left.' : 'Forehand goes from left to right.' : hand > 0 ? 'Backhand goes from left to right.' : 'Backhand goes from right to left.'; go('test'); } return; } // taking the racket back
      odd = 0; note = ''; tests.push(q); fx('swing', 1); fx('smack', .8 + clamp(q.peak / 1400, 0, .4)); whip = 1; if (tests.length < 6) return go('test');
      const own = L => ({ r: Math.round(clamp(mid(L, 'peak'), 380, 1500)), y: Math.round(clamp(mid(L, 'yaw'), -80, 80)), l: Math.round(clamp(mid(L, 'lift'), -.4, .6) * 100) / 100, o: Math.round(clamp(mid(L, 'open'), -50, 50)) }); cal = { f: own(tests.slice(0, 3)), b: own(tests.slice(3)) }; keep(); fx('ready'); return go('ok');
    }
    if (page !== 'play') return; const c = (cal || { f: BASE, b: BASE })[side], a = wrap(q.yaw - c.y);
    // Your own strong swing counts as 82 out of 100, so gentle and hard are both in reach. Swinging further round than usual sends the ball further round too.
    const over = q.lift < -.6, aim = clamp((over ? q.yaw / 30 : a / 42) * (1 - q.tall) + q.right * 1.3 * (over ? 1 : q.tall), -1, 1), brush = clamp((q.lift - c.l) / .4 - q.flat * (q.open - c.o) / 50, -1, 1); M.learn = cal && !over && q.tall < .1 && Math.abs(a) < 45 ? [c, a * .07] : null;
    send(clamp(.12 + (q.peak - 230) / Math.max(160, c.r - 230) * .7, .1, 1), q.lift, q.dir, 0, aim, brush, q.age);
  }
  function send(pw, lift, dir, touch, aim = 0, brush = 0, age = 0) { n++; whip = 1; fx('swing', .8 + pw * .5); out.swing([n, Math.round(pw * 100) / 100, Math.round(lift * 100) / 100, Math.round(dir * 100) / 100, touch, Math.round(aim * 100) / 100, Math.round(brush * 100) / 100, Math.round(clamp(age, 0, .2) * 1000) / 1000]); spin(); }
  // Must be called straight from a tap: iPhones only show the permission question then.
  async function ask() {
    if (self.NO_TILT) return 'here'; if (!isSecureContext) return 'secure'; const E = self.DeviceOrientationEvent; if (!E) return 'none';
    const F = self.DeviceMotionEvent; if (typeof E.requestPermission === 'function') { let r; const q = E.requestPermission(); try { F?.requestPermission?.().catch(() => {}); } catch {} try { r = await q; } catch { r = 'denied'; } if (r !== 'granted') return 'denied'; }
    if (!M.on) { M.on = true; addEventListener('deviceorientation', sensor); addEventListener('devicemotion', gyro); } for (let i = 0; i < 30 && !M.t; i++) await new Promise(r => setTimeout(r, 50)); return M.t ? 'ok' : 'none';
  }
  const WHY = { here: 'Swinging only works on the website version, so here you swipe instead.', none: 'This phone isn’t sharing its motion sensor, so you’re set to swiping.', secure: 'Swinging needs a secure (https) address, so you’re set to swiping.', denied: 'Motion access is off, so you’re set to swiping. To turn it on, close this page, open it again and choose Allow.' };

  /* ---------- pages ---------- */
  const PIC = `<svg viewBox="0 0 260 170" aria-hidden="true"><path d="M28 138 A112 112 0 0 1 206 44" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" stroke-dasharray="2 21"/><path d="M196 22 L232 40 L202 66 Z" fill="#fff" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><g transform="rotate(28 120 120)"><rect x="92" y="42" width="58" height="108" rx="14" fill="${INK}"/><rect x="99" y="50" width="44" height="92" rx="8" fill="#5ab4ff"/><ellipse cx="121" cy="84" rx="16" ry="20" fill="none" stroke="#fff" stroke-width="5"/><path d="M121 104 V130" stroke="#fff" stroke-width="7" stroke-linecap="round"/></g><circle cx="222" cy="112" r="20" fill="#d6f04a" stroke="${INK}" stroke-width="5"/><path d="M207 100 Q222 112 208 125 M237 100 Q222 112 236 125" fill="none" stroke="#fff" stroke-width="4"/></svg>`;
  const BAT = `<svg viewBox="0 0 260 170" aria-hidden="true"><path d="M28 138 A112 112 0 0 1 206 44" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" stroke-dasharray="2 21"/><path d="M196 22 L232 40 L202 66 Z" fill="#fff" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><g transform="rotate(28 120 120)"><rect x="92" y="42" width="58" height="108" rx="14" fill="${INK}"/><rect x="99" y="50" width="44" height="92" rx="8" fill="#5ab4ff"/><path d="M121 66 V94" stroke="${INK}" stroke-width="24" stroke-linecap="round"/><path d="M121 94 V130" stroke="${INK}" stroke-width="14" stroke-linecap="round"/><path d="M121 66 V94" stroke="#efbf78" stroke-width="16" stroke-linecap="round"/><path d="M121 94 V130" stroke="#efbf78" stroke-width="7" stroke-linecap="round"/></g><path d="M222 88 l6 13 14 -3 -5 13 12 8 -13 6 1 14 -14 -5 -9 11 -5 -13 -14 1 7 -12 -9 -11 14 -3z" fill="${SUN}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/></svg>`;
  const b = (k, t, m) => `<button data-b="${k}"${m ? ' class="main"' : ''}>${t}</button>`, ready = () => page === 'play' ? mode === 'motion' ? 1 : 2 : 0;
  function go(p) {
    page = p; const play = p === 'play'; pad.hidden = bar.hidden = !play; panel.hidden = play; for (const q of bar.children) q.hidden = mode === 'motion' ? /lob|drop|block/.test(q.dataset.b) : q.dataset.b === 'mid' || (bat ? /lob|drop/ : /block/).test(q.dataset.b); if (guard) shield(0); out.state(ready(), hand); if (play) return spin();
    panel.innerHTML = p === 'start' ? `${bat ? BAT : PIC}<h2>Your phone is the ${bat ? 'bat' : 'racket'}</h2><p>Hold it tight like a ${bat ? 'bat' : 'racket'} handle, and make sure there’s space around you.</p><div class="two"><button data-b="right" aria-pressed="${hand > 0}">Right hand</button><button data-b="left" aria-pressed="${hand < 0}">Left hand</button></div>${self.NO_TILT ? '' : b('motion', 'Turn on swinging', 1)}${b('touch', self.NO_TILT ? 'Start, swipe to swing' : 'Swipe on the screen instead', self.NO_TILT)}${b('look', 'Choose your look')}`
      : p === 'wait' ? '<h2>One moment…</h2><p>If your phone asks about motion, choose Allow.</p>'
      : p === 'aim' ? `<div class="tap" data-b="aimed">${bat ? BAT : PIC}<h2>Point the top of your phone at the big screen</h2><p>Then tap here.</p></div>${cal ? b('again', 'Measure my swing again') : ''}`
      : p === 'test' ? `<div class="tap"><h2>${tests.length < 3 ? tests.length ? bat ? 'Nice! Same way again' : 'Nice! Forehand again' : bat ? 'Swing the bat three times' : 'Swing three forehands' : tests.length === 3 ? bat ? 'Now three the other way' : 'Now three backhands' : bat ? 'Nice! Same way again' : 'Nice! Backhand again'}</h2><p>${note || (tests.length < 3 ? bat ? `Start on your ${hand > 0 ? 'right' : 'left'} and swing across your body.` : 'Swing across your body like you’re hitting a good shot.' : 'Swing the other way, from across your body.') + ' This teaches the game your own swing.'}</p><div class="pips">${[0, 1, 2].map(i => `<i${i < (tests.length < 3 ? tests.length : tests.length - 3) ? ' class="on"' : ''}>${i + 1}</i>`).join('')}</div></div>${b('skip', 'Skip')}`
      : p === 'ok' && bat ? `<h2>Bat ready!</h2><p><b>Swing</b> left and right to bonk. Rest between swings, because wild swinging tires you out.</p><p><b>Block:</b> stand the phone up straight and hold still.</p><p><b>Chop</b> straight down to smash through a block.</p><p><b>Knocked down?</b> Shake the phone to get up.</p>${Buzz.ios ? '<p>Keep your thumb on the bat picture to feel the hits.</p>' : ''}${b('play', 'Play', 1)}`
      : p === 'ok' ? `<h2>Racket ready!</h2><p>Your player runs to the ball. Swing as the ring closes, forehand or backhand like the screen shows.</p><p><b>Aim:</b> swing further round to the left or right. Early and late swings change it too.</p><p><b>Spin:</b> brush up for topspin, chop down for slice. Swing straight up for a lob.</p><p><b>Serve:</b> lift the phone to toss, then swing down at the top.</p>${Buzz.ios ? '<p>Keep your thumb on the racket picture to feel the ball.</p>' : ''}${b('play', 'Play', 1)}`
      : p === 'why' ? `<h2>Swipe to swing</h2>${note ? `<p>${note}</p>` : ''}<p>${bat ? 'Swipe left or right to swing the bat, and down to chop. Hold the block button to block.' : 'Swipe the way you want the ball to go. Faster swipes hit harder. Tap for a gentle shot.'}</p>${b('play', 'Got it', 1)}`
      : `<h2>${bat ? 'Bat' : 'Racket'} setup</h2>${mode === 'motion' ? b('aim', 'Set up my swing again') + b('touch', 'Swipe on the screen instead') : self.NO_TILT ? '' : b('motion', 'Swing the phone')}<div class="two"><button data-b="right" aria-pressed="${hand > 0}">Right hand</button><button data-b="left" aria-pressed="${hand < 0}">Left hand</button></div>${b('look', 'Change your look')}${b('play', 'Back to the game', 1)}`;
  }
  let lock = 0; panel.addEventListener('pointerdown', e => { if (e.target.closest('.tap')?.dataset.b !== 'aimed') return; e.preventDefault(); wake(); if (now() < lock) return; lock = now() + 400; centre(); fx('ready'); tests = []; odd = 0; note = ''; go(cal ? bat && !told++ ? 'ok' : 'play' : 'test'); });
  root.addEventListener('click', async e => {
    const k = e.target.closest('button[data-b]')?.dataset.b; if (!k || k === 'block') return; wake(); if (k === 'play' && bat) told = 1;
    if (k === 'motion') { const p = ask(); go('wait'); const r = await p; if (r === 'ok') { mode = 'motion'; go('aim'); } else { mode = 'touch'; note = WHY[r]; go('why'); } }
    else if (k === 'touch') { mode = 'touch'; note = ''; go(page === 'setup' ? 'play' : 'why'); } else if (k === 'right' || k === 'left') { hand = k === 'left' ? -1 : 1; set('ca-hand', String(hand)); fx('click'); go(page); }
    else if (k === 'again') { centre(); tests = []; odd = 0; note = ''; go('test'); } else if (k === 'skip') { cal ||= { f: { ...BASE }, b: { ...BASE } }; go('ok'); } else if (k === 'look') look(); else if (k === 'mid') { centre(); fx('ready'); }
    else if (k === 'lob') send(.6, 1, 0, 1); else if (k === 'drop') send(.4, -1, 0, 1); else if (k === 'setup') go(mode ? 'setup' : 'start'); else go(k);
  });

  { const q = bar.querySelector('[data-b=block]'); q.style.touchAction = 'none'; q.addEventListener('pointerdown', e => { e.preventDefault(); wake(); try { q.setPointerCapture(e.pointerId); } catch {} shield(1); }); for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) q.addEventListener(t, () => { if (guard) shield(0); }); }
  /* ---------- swiping, for phones without the sensor ---------- */
  const F = new Map(); pad.addEventListener('pointerdown', e => { if (!Buzz.ios) e.preventDefault(); wake(); try { pad.setPointerCapture(e.pointerId); } catch {} F.set(e.pointerId, { x: e.clientX, y: e.clientY, t: now(), L: [[now(), e.clientX, e.clientY]], done: 0 }); });
  pad.addEventListener('pointermove', e => { const f = F.get(e.pointerId); if (!f || f.done || mode === 'motion') return; const t = now(); f.L.push([t, e.clientX, e.clientY]); while (f.L.length > 2 && t - f.L[0][0] > 70) f.L.shift(); const q = f.L[0], dx = e.clientX - q[1], dy = e.clientY - q[2], l = hyp(dx, dy), v = l / Math.max(12, t - q[0]) * 1000; if (l > 34 && v > 420) { f.done = 1; send(clamp(.3 + (v - 420) / 2200, .3, 1), dy > l * .8 ? -1 : 0, clamp(dx / l * 1.15, -1, 1), 1); } });
  const end = e => { const f = F.get(e.pointerId); F.delete(e.pointerId); if (!f || f.done || mode === 'motion' || e.type !== 'pointerup') return; const dx = e.clientX - f.x, dy = e.clientY - f.y, l = hyp(dx, dy), t = now() - f.t; if (l > 34 && t < 900) send(.36, dy > l * .8 ? -1 : 0, clamp(dx / l * 1.15, -1, 1), 1); else if (t < 260) send(.45, 0, 0, 1); }; // a slow swipe is a gentle shot
  pad.addEventListener('pointerup', end); pad.addEventListener('pointercancel', end);
  Buzz.rest(pad); if (!Buzz.ios) for (const t of ['touchstart', 'touchmove']) pad.addEventListener(t, e => e.preventDefault(), { passive: false });

  /* ---------- the racket picture ---------- */
  const word = (c, t, x, y, z, col) => { c.font = z + 'px "Lilita One",Figtree,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = z * .22; c.strokeStyle = INK; c.strokeText(t, x, y); c.fillStyle = col; c.fillText(t, x, y); };
  let raf = 0, lf = 0; const spin = () => { if (!raf) { lf = now(); raf = requestAnimationFrame(frame); } };
  const rr = (c, x, y, w, h, f) => { c.fillStyle = f; c.beginPath(); c.roundRect(x, y, w, h, h / 2); c.fill(); };
  function club(c, w, h, k, t, sway) { // the bat picture
    const jk = getComputedStyle(document.getElementById('pad')).getPropertyValue('--c') || SUN, full = (st.o[2] || 0) >= 3, body = o => { c.beginPath(); c.moveTo(-13 - o, 62); c.lineTo(-14 - o, -40); c.bezierCurveTo(-18 - o, -120, -46 - o, -170, -46 - o, -270); c.bezierCurveTo(-46 - o, -345 - o * 1.2, 46 + o, -345 - o * 1.2, 46 + o, -270); c.bezierCurveTo(46 + o, -170, 18 + o, -120, 14 + o, -40); c.lineTo(13 + o, 62); c.closePath(); };
    c.save(); c.translate(w / 2, h * .5 + 128 * k); c.rotate(sway); c.scale(k, k); c.lineJoin = c.lineCap = 'round'; if (guard) { c.fillStyle = '#8fe0ff66'; c.beginPath(); c.ellipse(0, -140, 130, 230, 0, 0, TAU); c.fill(); } if (full) { c.fillStyle = `rgba(255,190,60,${calm ? .5 : .4 + Math.sin(t / 110) * .2})`; c.beginPath(); c.ellipse(0, -215, 92, 158, 0, 0, TAU); c.fill(); }
    c.lineWidth = 22; c.strokeStyle = INK; body(0); c.stroke(); c.beginPath(); c.ellipse(0, 68, 25, 12, 0, 0, TAU); c.stroke(); c.fillStyle = '#efbf78'; c.fill(); body(0); c.fill(); c.save(); body(0); c.clip(); c.fillStyle = '#f9dca6'; c.fillRect(-34, -330, 15, 250); c.fillStyle = jk; c.fillRect(-60, -46, 120, 120); c.fillRect(-60, -232, 120, 34); c.fillStyle = '#fff'; c.fillRect(-60, -244, 120, 10); c.strokeStyle = '#ffffff90'; c.lineWidth = 5; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(-20, -34 + i * 18); c.lineTo(20, -46 + i * 18); c.stroke(); } c.restore();
    if (glow > .4 && last && last !== 'hurt') { c.save(); c.translate(0, -270); c.rotate(.2); c.beginPath(); for (let i = 0; i < 20; i++) { const a = i / 20 * TAU, q = (i % 2 ? 34 : 64) * (last === 'fire' ? 1.5 : 1) * glow; c.lineTo(Math.cos(a) * q, Math.sin(a) * q); } c.closePath(); c.lineWidth = 10; c.strokeStyle = INK; c.stroke(); c.fillStyle = last === 'fire' ? '#ff6a52' : SUN; c.fill(); c.restore(); } c.restore();
  }
  function frame() {
    raf = 0; if (root.hidden || page !== 'play') return; raf = requestAnimationFrame(frame); const t = now(), dt = Math.min(.1, (t - lf) / 1000); lf = t; glow = Math.max(0, glow - dt * 2.2); whip = Math.max(0, whip - dt * 3.5); won = Math.max(0, won - dt * .8);
    const r = Math.min(2, devicePixelRatio || 1), w = pad.clientWidth, h = pad.clientHeight; if (!w || !h) return; if (cv.width !== Math.round(w * r) || cv.height !== Math.round(h * r)) { cv.width = Math.round(w * r); cv.height = Math.round(h * r); } const c = cv.getContext('2d'), o = st.o || [], full = o[2] >= 3; c.setTransform(r, 0, 0, r, 0, 0); c.clearRect(0, 0, w, h);
    if (glow > 0) { c.fillStyle = last === 'hurt' ? `rgba(40,10,20,${glow * .6})` : last === 'fire' ? `rgba(255,150,40,${glow * .7})` : last === 'sweet' ? `rgba(255,232,110,${glow * .7})` : `rgba(255,255,255,${glow * .5})`; c.fillRect(0, 0, w, h); }
    const k = Math.min(w / 260, h / 470), sway = calm ? 0 : Math.sin(whip * Math.PI) * -.28 + Math.sin(t / 900) * .015; if (bat) club(c, w, h, k * .94, t, sway); else { c.save(); c.translate(w / 2, h * .5 + 170 * k); c.rotate(sway); c.scale(k, k); c.lineJoin = c.lineCap = 'round';
    const jk = getComputedStyle(document.getElementById('pad')).getPropertyValue('--c') || SUN; if (full) { c.fillStyle = `rgba(255,190,60,${calm ? .5 : .4 + Math.sin(t / 110) * .2})`; c.beginPath(); c.ellipse(0, -250, 112, 134, 0, 0, TAU); c.fill(); }
    c.strokeStyle = INK; c.lineWidth = 30; c.beginPath(); c.moveTo(-34, -146); c.lineTo(0, -78); c.lineTo(34, -146); c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = 17; c.stroke(); c.strokeStyle = INK; c.lineWidth = 46; c.beginPath(); c.moveTo(0, -66); c.lineTo(0, 44); c.stroke(); c.strokeStyle = '#3d4657'; c.lineWidth = 34; c.stroke(); c.strokeStyle = '#ffffff55'; c.lineWidth = 5; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(-14, -48 + i * 17); c.lineTo(14, -58 + i * 17); c.stroke(); }
    c.save(); c.beginPath(); c.ellipse(0, -250, 84, 106, 0, 0, TAU); c.fillStyle = '#ffffff30'; c.fill(); c.clip(); c.strokeStyle = '#ffffff'; c.lineWidth = 3; for (let i = -5; i < 6; i++) { const q = glow * Math.sin(t / 22 + i) * 4; c.beginPath(); c.moveTo(i * 17 + q, -370); c.lineTo(i * 17 + q, -130); c.moveTo(-100, -250 + i * 21 + q); c.lineTo(100, -250 + i * 21 + q); c.stroke(); } c.restore();
    c.lineWidth = 32; c.strokeStyle = INK; c.beginPath(); c.ellipse(0, -250, 93, 115, 0, 0, TAU); c.stroke(); c.lineWidth = 20; c.strokeStyle = jk; c.stroke(); c.lineWidth = 5; c.strokeStyle = '#ffffff90'; c.beginPath(); c.ellipse(0, -250, 96, 118, 0, 3.5, 4.5); c.stroke();
    if (glow > .55 && last) { c.fillStyle = '#d6f04a'; c.strokeStyle = INK; c.lineWidth = 6; c.beginPath(); c.arc(0, -250, 34 * glow + 8, 0, TAU); c.fill(); c.stroke(); } c.restore(); }
    for (let i = 0; i < 3; i++) { c.beginPath(); for (let j = 0; j < 10; j++) { const a = -Math.PI / 2 + j * Math.PI / 5, q = j % 2 ? 8 : 16; c.lineTo(28 + i * 38 + Math.cos(a) * q, 30 + Math.sin(a) * q); } c.closePath(); c.lineWidth = 5; c.strokeStyle = INK; c.stroke(); c.fillStyle = i < (o[2] || 0) ? SUN : '#ffffff50'; c.fill(); }
    if (bat && o[3] === 3) { rr(c, 24, h - 86, w - 48, 22, INK); if (o[8] > 4) rr(c, 28, h - 82, (w - 56) * o[8] / 100, 14, '#7dff8a'); }
    const say = bat ? won > 0 ? ['You win!', '#d6f04a'] : o[3] === 3 ? [mode === 'motion' ? 'Shake to get up!' : 'Swipe to get up!', SUN] : guard && o[7] ? ['Blocking', '#b9ecff'] : glow > .2 ? [last === 'fire' ? 'Mega bonk!' : last === 'sweet' ? 'Counter!' : last === 'block' ? 'Blocked it!' : last === 'hurt' ? 'Ouch!' : 'Bonk!', '#fff'] : full ? ['Hit hard!', SUN] : null : won > 0 ? ['Your point!', '#d6f04a'] : o[3] === 1 ? [mode === 'motion' ? 'Lift to toss' : 'Swipe to toss', '#fff'] : o[3] === 2 ? ['Now hit it!', '#d6f04a'] : full ? ['Swing hard!', SUN] : glow > .2 ? [last === 'fire' ? 'Sunny smash!' : last === 'sweet' ? 'Perfect!' : last === 'good' ? 'Good hit' : o[7] < 0 ? 'A bit early' : o[7] > 0 ? 'A bit late' : 'Hit', '#fff'] : null; if (say) word(c, say[0], w / 2, h - 36, 32, say[1]);
  }
  go('start');
  return { hand: () => hand, get mode() { return mode; }, back() { go(mode ? page === 'play' ? 'play' : page : 'start'); },
    // o = what the big screen says: [hits, how good, stars, serving, points won, points lost, on fire]
    update(o, on, asBat) {
      here = 1;
      if (bat !== (asBat ? 1 : 0)) { bat = asBat ? 1 : 0; st.o = []; glow = won = 0; if (guard) shield(0); go(!mode ? 'start' : bat && !told ? mode === 'motion' ? 'ok' : 'why' : 'play'); }
      if (bat) { // [hits, how good, stars, 3 = knocked down, times hurt, blocks, mega, blocking, how far up, won]
        if (!Array.isArray(o)) { st.o = []; return page === 'play' ? spin() : 0; } const p = st.o; if (p.length) { if (o[4] > p[4]) { last = 'hurt'; glow = 1; fx('ouch'); Buzz.hit([90, 40, 60], 2); } if (o[5] > p[5]) { last = 'block'; glow = 1; fx('clack'); Buzz.hit(45, 1); } if (o[0] > p[0]) { M.learn = null; last = o[6] ? 'fire' : o[1] === 2 ? 'sweet' : 'hit'; glow = 1; fx(o[6] ? 'megabonk' : 'bonk'); Buzz.hit(o[6] ? [70, 30, 130] : o[1] === 2 ? 75 : 45, o[6] ? 3 : o[1] === 2 ? 2 : 1); } if (o[3] === 3 && p[3] !== 3) { fx('dizzy'); Buzz.hit([120, 60, 120], 3); } if (o[2] === 3 && p[2] < 3) fx('gold'); if (o[9] && !p[9]) { won = 2.4; fx('ding'); } } st.o = o; if (page === 'play') spin(); return;
      }
      if (Array.isArray(o)) { const p = st.o; if (p.length) { if (o[0] > p[0]) { if (M.learn) { M.learn[0].y += M.learn[1]; M.learn = null; } /* only a real hit teaches it your usual aim, which also follows slow drift */ last = o[6] ? 'fire' : o[1] === 2 ? 'sweet' : o[1] ? 'good' : 'hit'; glow = 1; fx(o[6] ? 'blaze' : o[1] === 2 ? 'sweet' : 'smack'); Buzz.hit(o[6] ? [60, 30, 110] : o[1] === 2 ? 70 : 40, o[6] ? 3 : o[1] === 2 ? 2 : 1); } if (o[4] > p[4]) { won = 1; fx('ding'); } if (o[3] === 2 && p[3] !== 2) fx('toss'); if (o[2] === 3 && p[2] < 3) fx('gold'); } st.o = o; } else st.o = []; if (page === 'play') spin(); },
    stop() { here = 0; F.clear(); if (guard) shield(0); } };
};
