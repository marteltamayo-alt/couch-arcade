// The phone as a toy blaster: motion sensor in, crosshair out, and the whole screen is the ammo.
// Hold it like a TV remote. The top edge is the barrel. No camera is used.
const Blaster = ({ root, snd, wake, calm, get, set, out, guns, hack }) => {
  const D = Math.PI / 180, INK = '#1d1a16', SUN = '#ffc917', TAU = Math.PI * 2, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), hyp = Math.hypot, now = () => performance.now();
  const SKIN = ['#ffe0c7', '#f4c096', '#dc9e6e', '#c08254', '#96603b', '#6b432b'], HAIR = ['#2b211f', '#5a3a28', '#a5673a', '#efc566', '#d9573f', '#9aa3b5'];
  const LOOK = [['Skin', SKIN], ['Hair', ['Swept', 'Short', 'Spiky', 'Curly', 'Long', 'Cap']], ['Hair colour', HAIR], ['Eyes', ['Plain', 'Glasses', 'Shades']], ['Face', ['Clean', 'Moustache', 'Beard']]];
  const list = (k, d, lo, hi) => { try { const v = JSON.parse(get(k)); return Array.isArray(v) && v.length === d.length && v.every((n, i) => Number.isFinite(n) && n >= lo[i] && n <= hi[i]) ? v : d; } catch { return d; } };
  let lk = list('ca-look', [1, 0, 0, 1, 0], [0, 0, 0, 0, 0], [5, 5, 5, 2, 2]).map(Math.floor), half = list('ca-aim', [21, 12.5], [4, 3], [50, 40]);
  let mode = '', page = 'start', back = '', ready = 0, note = '';

  const css = document.createElement('style'); css.textContent = `
#gun{flex:1;min-height:0;display:grid;grid-template-rows:minmax(0,1fr) auto minmax(110px,24vh);gap:10px;padding:0 10px 12px;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}#gun .stay{position:sticky;bottom:0}#gun[hidden],#gun [hidden]{display:none!important}
#gun .mag{position:relative;border-radius:26px;background:#0000002b;overflow:hidden;touch-action:none;min-height:0}#gun canvas.am{position:absolute;inset:0;width:100%;height:100%}
#gun .bar{display:grid;grid-template-columns:1fr 1.7fr 1fr;gap:10px}#gun .bar [data-b=load]{background:#1f8fff;color:#fff;font-size:21px;box-shadow:inset 0 0 0 4px #ffffff80}#gun .bar.two{grid-template-columns:1.7fr 1fr}
#gun .trg{border-radius:30px;background:#ff4d4d;border:5px solid ${INK};box-shadow:inset 0 0 0 5px #ffffffa0,0 7px 0 ${INK};color:#fff;display:grid;place-items:center;font:400 52px/1 "Lilita One",Figtree,sans-serif;touch-action:none;margin-bottom:7px;text-shadow:0 3px 0 #a92727}#gun .trg.on{transform:translateY(6px);box-shadow:inset 0 0 0 5px #ffffffa0,0 1px 0 ${INK}}
#gun.side{grid-template-rows:none;grid-template-columns:minmax(0,1fr) 108px minmax(150px,26vw)}#gun.side.flip{grid-template-columns:minmax(150px,26vw) 108px minmax(0,1fr)}#gun.side.flip .mag{order:3}#gun.side.flip .bar{order:2}#gun.side .bar,#gun.side .bar.two{grid-template-columns:1fr;grid-template-rows:1fr 1.7fr 1fr}#gun.side .bar button{min-height:44px;font-size:15px}#gun.side .bar [data-b=load]{font-size:20px}#gun.side .set{grid-column:1/-1;max-width:620px}#gun.side .tap{min-height:52vh}#gun.side .tap svg{width:84px}#gun button{min-height:56px;padding:8px 10px;font:inherit;font-weight:800;font-size:17px;border:0;border-radius:18px;background:#fff;color:${INK};touch-action:manipulation}
#gun button.main{background:${INK};color:#fff}#gun button:active{transform:translateY(2px)}#gun button:focus-visible{outline:4px solid ${INK};outline-offset:2px}
#gun .set{grid-row:1/-1;overflow:auto;touch-action:pan-y;display:grid;align-content:safe center;gap:12px;max-width:440px;width:100%;margin:0 auto;text-align:center}#gun .set h2{margin:0;font-size:28px;line-height:1.12;text-wrap:balance}#gun .set p{margin:0;font-size:17px;line-height:1.4}
#gun .tap{min-height:46vh;display:grid;place-items:center;align-content:center;gap:16px;border-radius:26px;background:#0000002b;padding:20px;touch-action:none}#gun .tap svg{width:min(38vw,150px);height:auto}
#gun .row{display:grid;gap:6px;text-align:left}#gun .row b{font-size:15px}#gun .row div{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:6px}#gun .row button{min-height:44px;padding:4px;font-size:14px;border-radius:14px;min-width:0}#gun .row [aria-pressed=true]{box-shadow:0 0 0 4px ${INK}}#gun .face{width:150px;height:150px;margin:0 auto;display:block}`;
  document.head.append(css);
  root.innerHTML = '<div class="mag"><canvas class="am"></canvas></div><div class="bar"><button data-b="centre">Recentre</button><button data-b="load">Reload</button><button data-b="setup">Setup</button></div><div class="trg" role="button" aria-label="Fire">Fire</div><div class="set" hidden></div>';
  const mag = root.querySelector('.mag'), cv = root.querySelector('.am'), barEl = root.querySelector('.bar'), panel = root.querySelector('.set'), recentre = root.querySelector('[data-b=centre]'), trg = root.querySelector('.trg');
  // Which way the barrel (the phone's top edge) lies on the screen: 0 up, 1 left, 2 right
  const lie = () => { if (innerWidth <= innerHeight) return 0; const a = (screen.orientation && typeof screen.orientation.angle === 'number' ? screen.orientation.angle : window.orientation || 90); return a === 270 || a === -90 ? 2 : 1; };
  const turn = () => { const l = lie(); root.classList.toggle('side', l > 0); root.classList.toggle('flip', l === 2); }; addEventListener('resize', turn); turn();

  /* ---------- aiming ---------- */
  // Where the top edge of the phone points, as degrees to the right and degrees up.
  const S = { t: 0, yaw: 0, pit: 0, fy: null, fp: 0, vy: 0, vp: 0, hist: [], hold: 0, on: false }, C = { y: 0, p: 0 }, wrap = a => ((a + 180) % 360 + 360) % 360 - 180; let ax = 0, ay = 0, duck = 0, sentA = 0;
  function sensor(e) {
    if (typeof e.beta !== 'number' || typeof e.gamma !== 'number') return; const a = (e.alpha || 0) * D, b = e.beta * D, t = now(), dt = clamp((t - S.t) / 1000, .004, .1); S.t = t;
    const x = -Math.sin(a) * Math.cos(b), y = Math.cos(a) * Math.cos(b), z = Math.sin(b), pit = Math.asin(clamp(z, -1, 1)) / D; if (Math.abs(pit) < 82) S.yaw = Math.atan2(x, y) / D; S.pit = pit;
    if (S.fy === null) { S.fy = S.yaw; S.fp = S.pit; }
    // Steady when the hand is still, quick when it flicks
    const dy = wrap(S.yaw - S.fy), dp = S.pit - S.fp, v = hyp(dy, dp) / dt, k = 1 - Math.exp(-dt * TAU * (1.5 + v * .045)); S.v = v; S.fy = wrap(S.fy + dy * k); S.fp += dp * k; aimNow();
  }
  function aimNow() {
    if (mode !== 'motion' || page !== 'play') return; const t = now(); let dy = wrap(S.fy - C.y); const dp = S.fp - C.p, [hy, hp] = half;
    const low = dp < -hp - (duck ? 7 : 13) ? 1 : 0; if (low !== duck) { duck = low; out.duck(duck); } if (duck) return;
    // Pointing far past an edge pulls the middle along, which quietly undoes drift
    if (Math.abs(dy) > hy * 1.7) { C.y = wrap(S.fy - Math.sign(dy) * hy * 1.7); dy = Math.sign(dy) * hy * 1.7; } if (dp > hp * 2) C.p = S.fp - hp * 2;
    const tn = (d, h) => clamp(Math.tan(clamp(d, -80, 80) * D) / Math.tan(h * D), -1, 1), x = tn(dy, hy), y = -tn(dp, hp); S.hist.push([t, x, y]); while (S.hist.length > 20) S.hist.shift(); if (t < S.hold) return; send(x, y);
  }
  function send(x, y, force) { x = Math.round(x * 1000) / 1000; y = Math.round(y * 1000) / 1000; const t = now(); if (!force && (x === ax && y === ay || t - sentA < (self.NO_TILT ? 45 : 14))) return; ax = x; ay = y; sentA = t; out.aim(x, y); }
  function centre() { S.fy = S.yaw; S.fp = S.pit; C.y = S.yaw; C.p = S.pit; S.hist = []; duck = 0; out.duck(0); send(0, 0, 1); }
  // Must be called straight from a tap: iPhones only show the permission question then.
  async function ask() {
    if (self.NO_TILT) return 'here'; if (!isSecureContext) return 'secure'; const E = self.DeviceOrientationEvent; if (!E) return 'none';
    if (typeof E.requestPermission === 'function') { let r; try { r = await E.requestPermission(); } catch { r = 'denied'; } if (r !== 'granted') return 'denied'; }
    if (!S.on) { S.on = true; addEventListener('deviceorientation', sensor); } for (let i = 0; i < 30 && !S.t; i++) await new Promise(r => setTimeout(r, 50)); return S.t ? 'ok' : 'none';
  }
  const WHY = { here: 'Motion aiming only works on the website version, so here you aim with touch.', none: 'This phone isn’t sharing its motion sensor, so you’re set to touch.', secure: 'Motion aiming needs a secure (https) address, so you’re set to touch.', denied: 'Motion access is off, so you’re set to touch. To turn it on, close this page, open it again and choose Allow.' };

  /* ---------- setup pages ---------- */
  const HOLD = `<svg viewBox="0 0 300 130" aria-hidden="true" style="width:min(100%,300px);margin:0 auto"><rect x="196" y="8" width="96" height="62" rx="8" fill="#fff" stroke="${INK}" stroke-width="6"/><circle cx="244" cy="39" r="15" fill="#ff5a4d"/><circle cx="244" cy="39" r="6" fill="#fff"/><path d="M116 77 L212 47" stroke="${INK}" stroke-width="5" stroke-dasharray="3 12" stroke-linecap="round"/><g transform="rotate(-17 66 92)"><rect x="12" y="66" width="104" height="50" rx="11" fill="${INK}"/><rect x="18" y="72" width="92" height="38" rx="6" fill="#fff"/><rect x="22" y="77" width="28" height="28" rx="8" fill="#ff4d4d"/><rect x="55" y="80" width="11" height="22" rx="5" fill="#1f8fff"/><g fill="${SUN}" stroke="${INK}" stroke-width="2"><rect x="72" y="78" width="16" height="7" rx="3"/><rect x="91" y="78" width="16" height="7" rx="3"/><rect x="72" y="88" width="16" height="7" rx="3"/><rect x="91" y="88" width="16" height="7" rx="3"/><rect x="72" y="98" width="16" height="7" rx="3"/><rect x="91" y="98" width="16" height="7" rx="3"/></g></g></svg>`;
  const target = '<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46" fill="#fff"/><circle cx="50" cy="50" r="34" fill="#ff5a4d"/><circle cx="50" cy="50" r="21" fill="#fff"/><circle cx="50" cy="50" r="9" fill="#ff5a4d"/></svg>';
  const corner = q => `<svg viewBox="0 0 160 90" aria-hidden="true"><rect x="4" y="4" width="152" height="82" rx="10" fill="#fff" stroke="${INK}" stroke-width="6"/><circle cx="${q ? 150 : 10}" cy="${q ? 80 : 10}" r="10" fill="#ff5a4d" stroke="${INK}" stroke-width="4"/></svg>`;
  const b = (k, t, m) => `<button data-b="${k}"${m ? ' class="main"' : ''}>${t}</button>`; let cor = null;
  function go(p) {
    page = p; const play = p === 'play'; mag.hidden = barEl.hidden = trg.hidden = !play; barEl.classList.toggle('two', mode !== 'motion'); panel.hidden = play; recentre.hidden = mode !== 'motion';
    if (play) { if (!ready) { ready = 1; } out.state(ready, lk); if (mode === 'touch') send(ax, ay, 1); spin(); return; } if (duck) { duck = 0; out.duck(0); } out.fire(0, 1);
    panel.innerHTML = p === 'start' ? `${HOLD}<h2>Your phone is the blaster</h2><p>Point its top edge at the big screen. Hold it flat like a TV remote, or sideways like a toy blaster.</p>${self.NO_TILT ? '' : b('motion', 'Turn on aiming', 1)}${b('touch', self.NO_TILT ? 'Start, aim with touch' : 'Aim with touch instead', self.NO_TILT)}${b('look', 'Choose your look')}`
      : p === 'wait' ? '<h2>One moment…</h2><p>If your phone asks about motion, choose Allow.</p>'
      : p === 'centre' ? `<div class="tap" data-b="tapc">${target}<h2>Point at the middle of the big screen</h2><p>Hold it there and tap here.</p></div>${b('touch', 'Aim with touch instead')}`
      : p === 'cor0' || p === 'cor1' ? `<div class="tap" data-b="tapk">${corner(p === 'cor1')}<h2>Point at the ${p === 'cor1' ? 'bottom right' : 'top left'} corner</h2><p>${note || 'Hold it there and tap here.'}</p></div>${b('play', 'Cancel')}`
      : p === 'look' ? `<canvas class="face" width="300" height="300"></canvas>${LOOK.map(([n, L], i) => `<div class="row"><b>${n}</b><div>${L.map((v, j) => v[0] === '#' ? `<button data-l="${i},${j}" aria-label="${n} ${j + 1}" aria-pressed="${lk[i] === j}" style="background:${v}"></button>` : `<button data-l="${i},${j}" aria-pressed="${lk[i] === j}">${v}</button>`).join('')}</div></div>`).join('')}${b('lookok', 'Done', 1).replace('main', 'main stay')}`
      : p === 'why' ? `<h2>Aim with touch</h2><p>${note}</p><p>Slide on the bullets to aim and press Fire to shoot.</p>${b('play', 'Got it', 1)}`
      : `<h2>Blaster setup</h2>${mode === 'motion' ? b('centre', 'Point at the middle again') + b('fit', 'Match my screen size') + b('touch', 'Aim with touch') : self.NO_TILT ? '' : b('motion', 'Aim by pointing the phone')}${b('look', 'Change your look')}${b('play', 'Back to the game', 1)}`;
    if (p === 'look') portrait(panel.querySelector('.face').getContext('2d'));
  }
  panel.addEventListener('pointerdown', e => { const k = e.target.closest('.tap')?.dataset.b; if (!k) return; e.preventDefault(); wake(); if (k === 'tapc') { centre(); snd(880, .15, 'triangle', .12, 1320); return go('play'); }
    if (page === 'cor0') { cor = [S.fy, S.fp]; note = ''; snd(660, .1, 'triangle', .1); return go('cor1'); } const w = wrap(S.fy - cor[0]) / 2, h = (cor[1] - S.fp) / 2; if (w < 4 || w > 50 || h < 3 || h > 40) { note = 'That didn’t look right. Let’s try again from this corner.'; return go('cor0'); }
    half = [w, h]; set('ca-aim', JSON.stringify(half.map(v => Math.round(v * 10) / 10))); C.y = wrap(cor[0] + w); C.p = S.fp + h; note = ''; snd(880, .15, 'triangle', .12, 1320); go('play'); });
  root.addEventListener('click', async e => {
    const l = e.target.closest('[data-l]'); if (l) { const [i, j] = l.dataset.l.split(',').map(Number); lk = [...lk]; lk[i] = j; for (const q of l.parentNode.children) q.setAttribute('aria-pressed', q === l); portrait(panel.querySelector('.face').getContext('2d')); set('ca-look', JSON.stringify(lk)); return out.state(ready, lk); }
    const k = e.target.closest('button[data-b]')?.dataset.b; if (!k) return; wake();
    if (k === 'motion') { const p = ask(); go('wait'); const r = await p; if (r === 'ok') { mode = 'motion'; go('centre'); } else { mode = 'touch'; note = WHY[r]; go('why'); } }
    else if (k === 'touch') { mode = 'touch'; go('play'); } else if (k === 'centre') { if (page === 'play') { centre(); snd(880, .12, 'triangle', .1, 1320); } else go('centre'); } else if (k === 'fit') { note = ''; go('cor0'); }
    else if (k === 'look') { back = page; go('look'); } else if (k === 'lookok') go(back || 'start'); else if (k === 'load') { if (now() - ldT > 900) reload(); } else go(k);
  });

  /* ---------- trigger ---------- */
  let am = guns[0].mag, gun = 0, hearts = 5, rl = 0, tapAt = 0, cd = 0, live = 0, flying = [], recoil = 0, held = 0, dry = 0, fillT = -9, auto = 0, ouch = 0, sizeN = 0; const F = new Map();
  function reload() { if (!live || gun || am >= guns[0].mag) return; out.act('load'); snd(320, .12, 'square', .06, 520); }
  function shot(t) { cd = t + guns[gun].cd * 1000 * (hack() ? .6 : 1); recoil = 1; tapAt = t; const i = guns[gun].mag - am; if (!hack()) am--; flying.push({ i, t }); if (flying.length > 12) flying.shift(); snd([760, 260, 900, 170][gun], [.1, .2, .06, .4][gun], gun === 3 ? 'sawtooth' : 'square', .08, [240, 70, 420, 50][gun]); if (!calm) navigator.vibrate?.(18); }
  function pull() {
    const t = now(); if (mode === 'motion' && S.v < 45 && !duck) { const o = S.hist.filter(h => t - h[0] >= 45).pop(); if (o) send(o[1], o[2], 1); S.hold = t + 80; } // a tap nudges the phone, so use the aim from just before it
    held++; out.fire(1); if (!live || hearts <= 0 || rl || duck || t < cd) return; if (am > 0 || hack()) shot(t); else { dry = t; snd(1200, .04, 'square', .06); }
  }
  const letGo = () => { held = Math.max(0, held - 1); if (!held) out.fire(0); };
  mag.addEventListener('pointerdown', e => { e.preventDefault(); wake(); try { mag.setPointerCapture(e.pointerId); } catch {} const f = { x: e.clientX, y: e.clientY, t: now(), d: 0, fire: mode === 'motion' || F.size > 0 }; F.set(e.pointerId, f); if (f.fire) pull(); });
  mag.addEventListener('pointermove', e => { const f = F.get(e.pointerId); if (!f || f.fire) return; const w = Math.min(mag.clientWidth, 380), dx = e.clientX - f.x, dy = e.clientY - f.y; f.d += hyp(dx, dy); f.x = e.clientX; f.y = e.clientY; if (f.d > 6) { S.px = clamp((S.px ?? ax) + dx / w * 2.5, -1, 1); S.py = clamp((S.py ?? ay) + dy / w * 4.4, -1, 1); send(S.px, S.py); } });
  const end = e => { const f = F.get(e.pointerId); if (!f) return; F.delete(e.pointerId); if (f.fire) return letGo(); if (S.px !== undefined) send(S.px, S.py, 1); if (e.type === 'pointerup' && now() - f.t < 260 && f.d < 12) { pull(); setTimeout(letGo, 50); } }; mag.addEventListener('pointerup', end); mag.addEventListener('pointercancel', end);
  const T = new Set(); trg.addEventListener('pointerdown', e => { e.preventDefault(); wake(); if (T.size) return; T.add(e.pointerId); try { trg.setPointerCapture(e.pointerId); } catch {} trg.classList.add('on'); pull(); });
  const up = e => { if (T.delete(e.pointerId)) { trg.classList.remove('on'); letGo(); } }; trg.addEventListener('pointerup', up); trg.addEventListener('pointercancel', up);
  for (const el of [mag, trg]) for (const t of ['touchstart', 'touchmove']) el.addEventListener(t, e => e.preventDefault(), { passive: false });
  // Reload on touch down, so it works while the other thumb is still on Fire
  let ldT = 0; barEl.addEventListener('pointerdown', e => { if (e.target.closest('[data-b=load]')) { ldT = now(); wake(); reload(); } });

  /* ---------- the ammo picture ---------- */
  const rr = (c, x, y, w, h, r, f) => { c.fillStyle = f; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
  function dart(c, x, y, w, h, g, ghost) { // a foam dart, pointing up
    const T = ['#ff6a4d', '#ff8d3a', '#ff6a4d', '#ff5a7a'][g], B = [SUN, '#ff9fb5', '#8fd0ff', '#9fe39a'][g], o = Math.max(1.5, w * .07); c.save(); c.translate(x, y); if (ghost) { c.globalAlpha = .22; rr(c, 0, 0, w, h, w * .46, INK); c.restore(); return; }
    rr(c, 0, 0, w, h, w * .46, INK); c.save(); c.beginPath(); c.roundRect(o, o, w - o * 2, h - o * 2, w * .42); c.clip(); c.fillStyle = B; c.fillRect(0, 0, w, h); c.fillStyle = T; c.fillRect(0, 0, w, h * .36); c.fillStyle = INK; c.fillRect(0, h * .36, w, o); c.fillStyle = '#ffffff70'; c.fillRect(w * .16, 0, w * .13, h); c.fillStyle = '#0000001f'; c.fillRect(w * .8, 0, w, h); c.restore();
    if (w > 26) { const e = h * .56; c.fillStyle = INK; for (const q of [-1, 1]) { c.beginPath(); c.ellipse(w / 2 + q * w * .17, e, w * .06, w * .085, 0, 0, TAU); c.fill(); } c.strokeStyle = INK; c.lineWidth = w * .05; c.lineCap = 'round'; c.beginPath(); c.arc(w / 2, e + w * .08, w * .1, .3, Math.PI - .3); c.stroke(); c.fillStyle = '#ff8fa6a0'; for (const q of [-1, 1]) { c.beginPath(); c.arc(w / 2 + q * w * .29, e + w * .12, w * .06, 0, TAU); c.fill(); } } c.restore();
  }
  const word = (c, t, x, y, z, col) => { c.font = z + 'px "Lilita One",Figtree,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = z * .22; c.strokeStyle = INK; c.strokeText(t, x, y); c.fillStyle = col; c.fillText(t, x, y); };
  function heart(c, x, y, r, col) { c.fillStyle = col; c.beginPath(); c.moveTo(x, y + r); c.bezierCurveTo(x - r * 1.9, y - r * .3, x - r * .9, y - r * 1.5, x, y - r * .5); c.bezierCurveTo(x + r * .9, y - r * 1.5, x + r * 1.9, y - r * .3, x, y + r); c.fill(); }
  let raf = 0, lastF = 0; const spin = () => { if (!raf) { lastF = now(); raf = requestAnimationFrame(frame); } };
  function frame() {
    raf = 0; if (root.hidden || page !== 'play') return; raf = requestAnimationFrame(frame); const t = now(), dt = Math.min(.1, (t - lastF) / 1000); lastF = t; recoil = Math.max(0, recoil - dt * 7); ouch = Math.max(0, ouch - dt * 2);
    const G = guns[gun]; if (held && live && t >= cd && !rl && !duck && hearts > 0 && (G.auto || hack()) && (am > 0 || hack())) shot(t);
    const r = Math.min(2, devicePixelRatio || 1), w = mag.clientWidth, h = mag.clientHeight; if (!w || !h) return; if (cv.width !== Math.round(w * r) || cv.height !== Math.round(h * r)) { cv.width = Math.round(w * r); cv.height = Math.round(h * r); } const c = cv.getContext('2d'); c.setTransform(r, 0, 0, r, 0, 0); c.clearRect(0, 0, w, h);
    if (ouch > 0) { c.fillStyle = `rgba(255,90,77,${ouch * .6})`; c.fillRect(0, 0, w, h); }
    for (let i = 0; i < 5; i++) { heart(c, 26 + i * 27, 27, 12, INK); heart(c, 26 + i * 27, 26.5, 8.5, i < hearts ? '#ff5f7a' : '#ffffff50'); } c.font = '22px "Lilita One",Figtree,sans-serif'; word(c, G.n, w - 18 - c.measureText(G.n).width / 2, 27, 22, '#fff');
    const n = G.mag, full = hack() ? n : am, way = lie(), top = 50, foot = 58, aw = w - 20, ah = h - top - foot, W0 = way ? ah : aw, H0 = way ? aw : ah; // the bullet area as seen along the barrel
    c.save(); c.translate(10 + aw / 2, top + ah / 2); if (way) c.rotate(way === 1 ? -Math.PI / 2 : Math.PI / 2); c.translate(-W0 / 2, -H0 / 2);
    const best = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 15].map(k => { const q = Math.ceil(n / k), a = Math.min(W0 / k * .84, H0 / q * .92 / 2.4); return [a, k, q]; }).sort((a, b) => b[0] - a[0])[0], bw = Math.min(best[0], 86), bh = bw * 2.4, cols = best[1], rows = best[2], cw = Math.min(W0 / cols, bw * 1.5), ch = Math.min(H0 / rows, bh * 1.16), kick = calm ? 0 : recoil * 9, ox = (W0 - cw * cols) / 2, oy = (H0 - ch * rows) / 2;
    const cell = i => [ox + (i % cols + .5) * cw - bw / 2, oy + (Math.floor(i / cols) + .5) * ch - bh / 2], since = (t - fillT) / 1000;
    for (let i = 0; i < n; i++) { const [x, y] = cell(i), left = i >= n - full, up = calm ? 1 : clamp((since - (i / n) * .3) / .16, 0, 1); dart(c, x, y, bw, bh, gun, 1); if (left && !rl) dart(c, x, y + kick + (1 - up) * 60, bw, bh, gun); }
    if (!calm) { flying = flying.filter(f => t - f.t < 260); for (const f of flying) { const q = (t - f.t) / 260, [x, y] = cell(clamp(f.i, 0, n - 1)); dart(c, x, y - q * q * (y + bh + 60) - q * 30, bw, bh, gun); } } c.restore();
    const y = h - 30; if (hearts <= 0) word(c, 'Dizzy! Hang on', w / 2, y, 26, '#ff9f9f'); else if (duck) word(c, 'Ducking', w / 2, y, 28, '#b9f0a0'); else if (rl) word(c, 'Reloading…', w / 2, y, 28, SUN); else if (full <= 0) { const z = 30 + (calm ? 0 : Math.sin(t / 90) * 2); word(c, 'Empty!', w / 2, h * .42, 54, '#ff8f86'); word(c, mode === 'motion' ? 'Dip to reload' : 'Press Reload', w / 2, h * .42 + 54, z, '#fff'); } else word(c, full + ' left', w / 2, y, 34, full <= 2 && n < 10 ? '#ffb0a8' : '#fff');
  }

  /* ---------- The portrait for the look page ---------- */
  function portrait(c) {
    const [sk, hr, hc, ey, bd] = lk, S1 = SKIN[sk], H = HAIR[hc], R = 82, x = 150, y = 160, jk = getComputedStyle(document.getElementById('pad')).getPropertyValue('--c') || SUN, blob = (px, py, rx, ry, f, a = 0) => { c.fillStyle = f; c.beginPath(); c.ellipse(px, py, rx, ry, a, 0, TAU); c.fill(); c.lineWidth = 6; c.strokeStyle = INK; c.stroke(); }, dot = (px, py, rx, ry, f, a = 0) => { c.fillStyle = f; c.beginPath(); c.ellipse(px, py, rx, ry, a, 0, TAU); c.fill(); };
    c.clearRect(0, 0, 300, 300); c.beginPath(); c.arc(150, 150, 150, 0, TAU); c.clip(); c.fillStyle = '#fff'; c.fillRect(0, 0, 300, 300); if (hr === 4) { rr(c, x - 98, y - 70, 196, 176, 60, INK); rr(c, x - 92, y - 64, 184, 164, 56, H); } if (hr === 3) for (let i = 0; i < 9; i++) blob(x + Math.cos(Math.PI + i * .3927) * 84, y - 18 + Math.sin(Math.PI + i * .3927) * 74, 26, 26, H);
    rr(c, x - 78, 236, 156, 90, 34, INK); rr(c, x - 72, 242, 144, 90, 30, jk); for (const q of [-1, 1]) blob(x + q * 84, y + 6, 14, 20, S1); blob(x, y, R, R - 4, S1);
    c.save(); c.beginPath(); c.ellipse(x, y, R - 3, R - 7, 0, 0, TAU); c.clip(); if (hr < 5) { c.fillStyle = H; c.fillRect(0, 0, 300, y - 44); for (let i = -2; i < 3; i++) dot(x + i * 34, y - 46, 22, 15, H); } if (bd === 2) { c.fillStyle = H; c.beginPath(); c.moveTo(x - 90, y + 14); c.quadraticCurveTo(x - 44, y + 24, x - 30, y + 28); c.quadraticCurveTo(x, y + 18, x + 30, y + 28); c.quadraticCurveTo(x + 44, y + 24, x + 90, y + 14); c.lineTo(x + 90, y + 100); c.lineTo(x - 90, y + 100); c.fill(); dot(x, y + 42, 19, 11, S1); } c.restore();
    if (hr === 2) { c.fillStyle = H; c.strokeStyle = INK; c.lineWidth = 6; c.lineJoin = 'round'; c.beginPath(); c.moveTo(x - 80, y - 28); [[-92, -74], [-58, -62], [-46, -108], [-18, -76], [4, -118], [22, -76], [52, -106], [58, -62], [92, -72], [80, -28]].forEach(p => c.lineTo(x + p[0], y + p[1])); c.stroke(); c.fill(); dot(x, y - 44, 70, 18, H); }
    if (hr === 0) { const P = () => { c.beginPath(); c.moveTo(x - 84, y + 4); c.quadraticCurveTo(x - 98, y - 58, x - 66, y - 82); c.quadraticCurveTo(x - 60, y - 104, x - 34, y - 100); c.quadraticCurveTo(x - 14, y - 128, x + 14, y - 112); c.quadraticCurveTo(x + 48, y - 126, x + 58, y - 98); c.quadraticCurveTo(x + 90, y - 90, x + 82, y - 58); c.quadraticCurveTo(x + 94, y - 24, x + 84, y + 4); c.quadraticCurveTo(x + 72, y - 14, x + 70, y - 34); c.quadraticCurveTo(x + 40, y - 34, x + 30, y - 50); c.quadraticCurveTo(x + 6, y - 32, x - 12, y - 48); c.quadraticCurveTo(x - 40, y - 28, x - 66, y - 36); c.quadraticCurveTo(x - 72, y - 14, x - 84, y + 4); c.closePath(); }; P(); c.lineWidth = 7; c.lineJoin = 'round'; c.strokeStyle = INK; c.stroke(); c.fillStyle = H; c.fill(); c.strokeStyle = '#ffffff30'; c.lineWidth = 5; c.lineCap = 'round'; for (const q of [-34, 4, 40]) { c.beginPath(); c.moveTo(x + q - 8, y - 64); c.quadraticCurveTo(x + q - 6, y - 88, x + q + 14, y - 94); c.stroke(); } }
    if (hr === 5) { c.fillStyle = INK; c.beginPath(); c.ellipse(x, y - 34, 88, 64, 0, Math.PI, 0); c.fill(); c.fillStyle = jk; c.beginPath(); c.ellipse(x, y - 38, 81, 55, 0, Math.PI, 0); c.fill(); rr(c, x - 84, y - 46, 168, 24, 12, INK); rr(c, x - 78, y - 42, 156, 14, 7, jk); }
    for (const q of [-1, 1]) { if (ey < 2) { dot(x + q * 32, y + 4, 15, 18, '#fff'); dot(x + q * 30, y + 5, 11, 14, '#33202c'); dot(x + q * 30 - 3, y - 1, 4, 5, '#fff'); } dot(x + q * 52, y + 30, 11, 8, '#ff8fa6b0'); c.strokeStyle = H; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); c.moveTo(x + q * 18, y - 25); c.lineTo(x + q * 46, y - 28); c.stroke(); if (ey === 1) { c.strokeStyle = '#3a3440'; c.lineWidth = 3.5; c.beginPath(); c.roundRect(x + q * 32 - 25, y - 18, 50, 45, 17); c.stroke(); } if (ey === 2) { rr(c, x + q * 32 - 25, y - 14, 50, 34, 13, '#2b2438'); rr(c, x + q * 32 - 17, y - 8, 14, 7, 3, '#8f9bd0'); } }
    if (ey) { c.strokeStyle = INK; c.lineWidth = 5; c.beginPath(); c.moveTo(x - 9, y); c.lineTo(x + 9, y); c.stroke(); } if (bd) for (const q of [-1, 1]) dot(x + q * 14, y + 28, 17, 7, H, q * .25); c.strokeStyle = INK; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - 20, y + 36); c.quadraticCurveTo(x, y + 66, x + 20, y + 36); c.closePath(); c.lineJoin = 'round'; c.stroke(); c.fillStyle = '#8c3546'; c.fill(); rr(c, x - 15, y + 37, 30, 7, 3, '#fff');
  }

  go('start');
  return { look: () => lk, ready: () => ready, get mode() { return mode; },
    // o = what the big screen says this player has: [ammo, magazine, weapon, hearts, reloading, just hit]
    update(o, on) { if (on && !live) { am = guns[0].mag; gun = 0; flying = []; } live = on ? 1 : 0; if (Array.isArray(o)) { const g = clamp(o[2] | 0, 0, guns.length - 1), q = clamp(o[0] | 0, 0, guns[g].mag); if (g !== gun) { gun = g; am = q; fillT = now(); snd(660, .25, 'triangle', .1, 1320); } else if (q > am && (now() - tapAt > 500 || q - am > 3 && rl) || q < am && now() - tapAt > 500) { if (q - am > 2) { fillT = now(); snd(700, .1, 'square', .07, 980); } am = q; } if (!o[4] && rl) { am = q; fillT = now(); snd(700, .1, 'square', .07, 980); } rl = o[4] ? 1 : 0; if (o[3] < hearts) { ouch = 1; snd(200, .3, 'sawtooth', .1, 70); if (!calm) navigator.vibrate?.(90); } hearts = o[3] | 0; } else if (!on) { hearts = 5; rl = 0; am = guns[0].mag; gun = 0; } if (page === 'play') spin(); },
    stop() { F.clear(); T.clear(); trg.classList.remove('on'); held = 0; if (duck) { duck = 0; } } };
};
