// The phone as a toy blaster: motion sensor in, crosshair out, and the whole screen is the ammo.
// Hold it like a TV remote. The top edge is the barrel. No camera is used.
(globalThis.MV ||= {}).blaster = 8;
const Blaster = ({ root, fx, wake, calm, get, set, out, guns, hack, looked }) => {
  const D = Math.PI / 180, INK = '#1d1a16', SUN = '#ffc917', TAU = Math.PI * 2, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), hyp = Math.hypot, now = () => performance.now();
  const SKIN = ['#ffe0c7', '#f4c096', '#dc9e6e', '#c08254', '#96603b', '#6b432b'], HAIR = ['#2b211f', '#5a3a28', '#a5673a', '#efc566', '#d9573f', '#9aa3b5'];
  const LOOK = [['Skin', SKIN], ['Hair', ['Swept', 'Short', 'Spiky', 'Curly', 'Long', 'Cap']], ['Hair colour', HAIR], ['Eyes', ['Plain', 'Glasses', 'Shades']], ['Face', ['Clean', 'Moustache', 'Beard']]];
  const list = (k, d, lo, hi) => { try { const v = JSON.parse(get(k)); return Array.isArray(v) && v.length === d.length && v.every((n, i) => Number.isFinite(n) && n >= lo[i] && n <= hi[i]) ? v : d; } catch { return d; } };
  let lk = list('ca-look', [1, 0, 0, 1, 0], [0, 0, 0, 0, 0], [5, 5, 5, 2, 2]).map(Math.floor), saved = list('ca-cal', [0, 0, 0, 0, 0, 0, 0, 0], Array(8).fill(-40), Array(8).fill(40));
  let gm = {}; const DEF = ['pop', 'scatter', 'buzz', 'boomer'], tgt = () => gm.tgt || 'pie';
  let mode = '', page = 'start', back = '', ready = 0, note = '', cal = [0, 0, 0];

  const css = document.createElement('style'); css.textContent = `
#gun{flex:1;min-height:0;display:grid;grid-template-rows:minmax(0,1fr) auto minmax(110px,24vh);gap:10px;padding:0 10px 12px;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}#gun .stay{position:sticky;bottom:0}#gun[hidden],#gun [hidden]{display:none!important}
#gun .mag{position:relative;border-radius:26px;background:#0000002b;overflow:hidden;touch-action:none;min-height:0}#gun canvas.am{position:absolute;inset:0;width:100%;height:100%}
#gun .bar{display:grid;grid-template-columns:1fr 1.7fr 1fr;gap:10px}#gun .bar [data-b=load]{background:#1f8fff;color:#fff;font-size:21px;box-shadow:inset 0 0 0 4px #ffffff80}#gun .bar.two{grid-template-columns:1.7fr 1fr}
#gun .trg{position:relative;border-radius:30px;background:#ff4d4d;border:5px solid ${INK};box-shadow:inset 0 0 0 5px #ffffffa0,0 7px 0 ${INK};color:#fff;display:grid;place-items:center;font:400 52px/1 "Lilita One",Figtree,sans-serif;touch-action:none;margin-bottom:7px;text-shadow:0 3px 0 #a92727}#gun .trg.on{transform:translateY(6px);box-shadow:inset 0 0 0 5px #ffffffa0,0 1px 0 ${INK}}
#gun.side{grid-template-rows:none;grid-template-columns:minmax(0,1fr) 108px minmax(150px,26vw)}#gun.side.flip{grid-template-columns:minmax(150px,26vw) 108px minmax(0,1fr)}#gun.side.flip .mag{order:3}#gun.side.flip .bar{order:2}#gun.side .bar,#gun.side .bar.two{grid-template-columns:1fr;grid-template-rows:1fr 1.7fr 1fr}#gun.side .bar button{min-height:44px;font-size:15px}#gun.side .bar [data-b=load]{font-size:20px}#gun.side .set{grid-column:1/-1;max-width:620px}#gun.side .tap{min-height:52vh}#gun.side .tap svg{width:84px}#gun button{min-height:56px;padding:8px 10px;font:inherit;font-weight:800;font-size:17px;border:0;border-radius:18px;background:#fff;color:${INK};touch-action:manipulation}
#gun button.main{background:${INK};color:#fff}#gun button:active{transform:translateY(2px)}#gun button:focus-visible{outline:4px solid ${INK};outline-offset:2px}
#gun .set{grid-row:1/-1;overflow:auto;touch-action:pan-y;display:grid;align-content:safe center;gap:12px;max-width:440px;width:100%;margin:0 auto;text-align:center}#gun .set h2{margin:0;font-size:28px;line-height:1.12;text-wrap:balance}#gun .set p{margin:0;font-size:17px;line-height:1.4}
#gun .tap{min-height:46vh;display:grid;place-items:center;align-content:center;gap:16px;border-radius:26px;background:#0000002b;padding:20px;touch-action:none}#gun .tap svg{width:min(38vw,150px);height:auto}
#gun.cal .set{align-content:stretch;overflow:hidden}#gun.cal .tap{min-height:0;height:100%}#gun .fill{width:min(100%,260px);height:18px;border-radius:9px;background:#00000040;overflow:hidden}#gun .fill i{display:block;height:100%;width:0;background:#fff;border-radius:9px}#gun .set .num{font-size:84px;line-height:1}#gun.px .mag{border-radius:10px;background:#120b2e;box-shadow:inset 0 0 0 5px #0a0620,inset 0 0 0 8px #6a55c8}#gun.px .trg{border-radius:14px;font-family:ui-monospace,Menlo,Consolas,monospace;font-weight:800;text-transform:uppercase}#gun.px .bar button{border-radius:10px}#gun .row{display:grid;gap:6px;text-align:left}#gun .row b{font-size:15px}#gun .row div{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:6px}#gun .row button{min-height:44px;padding:4px;font-size:14px;border-radius:14px;min-width:0}#gun .row [aria-pressed=true]{box-shadow:0 0 0 4px ${INK}}#gun .face{width:150px;height:150px;margin:0 auto;display:block}`;
  document.head.append(css);
  root.innerHTML = '<div class="mag"><canvas class="am"></canvas></div><div class="bar"><button data-b="centre">Recentre</button><button data-b="load">Reload</button><button data-b="setup">Setup</button></div><div class="trg" role="button" aria-label="Fire">Fire</div><div class="set" hidden></div>';
  const mag = root.querySelector('.mag'), cv = root.querySelector('.am'), barEl = root.querySelector('.bar'), panel = root.querySelector('.set'), recentre = root.querySelector('[data-b=centre]'), trg = root.querySelector('.trg');
  // Which way the barrel (the phone's top edge) lies on the screen: 0 up, 1 left, 2 right
  const lie = () => { if (innerWidth <= innerHeight) return 0; const a = (screen.orientation && typeof screen.orientation.angle === 'number' ? screen.orientation.angle : window.orientation || 90); return a === 270 || a === -90 ? 2 : 1; };
  const turn = () => { const l = lie(); root.classList.toggle('side', l > 0); root.classList.toggle('flip', l === 2); }; addEventListener('resize', turn); turn();

  /* ---------- where is the screen? ---------- */
  // Calibration: the player aims at five known spots. From those, work out the flat screen's place in front of the phone,
  // so every other spot lines up too, whatever the screen size and wherever the player sits.
  const SPOTS = [[0, 0], [-.8, -.72], [.8, -.72], [.8, .72], [-.8, .72]], TEST = [[-.45, -.35], [.5, .32], [.55, -.5], [-.55, .45], [0, -.08]];
  function uv(yaw,pit,C){const a=wrap(yaw-C.y)*D,p=pit*D,c=C.p*D,X=Math.sin(a)*Math.cos(p),Y=Math.sin(p),Z=Math.cos(a)*Math.cos(p),z=Math.max(.12,Z*Math.cos(c)+Y*Math.sin(c));return[X/z,(Y*Math.cos(c)-Z*Math.sin(c))/z]}
  const at=(M,[u,v])=>{const w=Math.max(.2,1+M[6]*u+M[7]*v);return[(M[0]*u+M[1]*v+M[2])/w,(M[3]*u+M[4]*v+M[5])/w]};
  function solve(rows,n){const A=Array.from({length:n},()=>Array(n+1).fill(0));for(const[r,b]of rows)for(let i=0;i<n;i++){for(let j=0;j<n;j++)A[i][j]+=r[i]*r[j];A[i][n]+=r[i]*b}for(let i=0;i<n;i++){let k=i;for(let j=i+1;j<n;j++)if(Math.abs(A[j][i])>Math.abs(A[k][i]))k=j;[A[i],A[k]]=[A[k],A[i]];if(Math.abs(A[i][i])<1e-9)return null;for(let j=0;j<n;j++)if(j!==i){const f=A[j][i]/A[i][i];for(let q=i;q<=n;q++)A[j][q]-=f*A[i][q]}}return A.map((r,i)=>r[n]/r[i])}
  function fit(P,lam=.15){let C={y:P[0].yaw,p:P[0].pit},M=null;for(let k=0;k<4;k++){const R=[];for(const q of P){const[u,v]=uv(q.yaw,q.pit,C),{x,y}=q;R.push([[u,v,1,0,0,0,-x*u,-x*v],x],[[0,0,0,u,v,1,-y*u,-y*v],y])}R.push([[0,0,0,0,0,0,lam,0],0],[[0,0,0,0,0,0,0,lam],0]);M=solve(R,8);if(!M)return null;
  // which way is the exact middle? turn there, and fit again around it
   const a=M[0],b=M[1],d=M[3],e=M[4],q=a*e-b*d;if(Math.abs(q)<1e-6)return null;const u=(-M[2]*e+M[5]*b)/q,v=(-M[5]*a+M[2]*d)/q;if(k<3){const c=C.p*D,Y=v*Math.cos(c)+Math.sin(c),Z=Math.cos(c)-v*Math.sin(c);C={y:wrap(C.y+Math.atan2(u,Z)/D),p:Math.atan2(Y,Math.hypot(u,Z))/D}}}
   let e=0;for(const q of P){const[x,y]=at(M,uv(q.yaw,q.pit,C));e+=(x-q.x)**2+(y-q.y)**2}return{C,M,err:Math.sqrt(e/P.length)}}
  const GUESS = [2.6, 0, 0, 0, -4.5, 0, 0, 0]; let M = saved[0] ? saved : GUESS, low = -12;
  function setM(m) { M = m; for (low = -1; low > -45 && at(M, uv(C.y, C.p + low, C))[1] < 1; low--); } // how far down the bottom edge is
  /* ---------- aiming ---------- */
  // Where the top edge of the phone points, as degrees to the right and degrees up. aim.js keeps it calm at rest and glued to the hand when it moves.
  const S = { t: 0, yaw: 0, pit: 0, R: null, o: null, hist: [], raw: [], yt: 0, y0: 0, vmax: 0, on: false }, C = { y: 0, p: 0 }, St = Aim.steady(), Gy = Aim.gyro(); function wrap(a) { return ((a + 180) % 360 + 360) % 360 - 180; } let ax = 0, ay = 0, duck = 0, sentA = 0;
  // Every tick of the sensor comes as two events, the angles and the turning speed, in no fixed order. If the speed always follows right after, wait for it.
  let wait = 0, angT = 0, after = 9;
  function spun(e) { Gy.hear(e.rotationRate); if (angT) after += (Math.min(20, now() - angT) - after) * .1; if (wait) take(); }
  function sensor(e) {
    if (typeof e.beta !== 'number' || typeof e.gamma !== 'number') return; if (wait) { take(); after += 3; }
    const a = (e.alpha || 0) * D, b = e.beta * D, g = e.gamma * D, sa = Math.sin(a), ca = Math.cos(a), sb = Math.sin(b), cb = Math.cos(b), sg = Math.sin(g), cg = Math.cos(g);
    S.R = [[ca * cg - sa * sb * sg, sa * cg + ca * sb * sg, -cb * sg], [-sa * cb, ca * cb, sb], [ca * sg + sa * sb * cg, sa * sg - ca * sb * cg, cb * cg]]; // the phone's right, top and front, in the room
    S.pit = Math.asin(clamp(sb, -1, 1)) / D; if (Math.abs(S.pit) < 82) S.yaw = Math.atan2(-sa * cb, ca * cb) / D; angT = now(); wait = 1; if (!(after < 5)) take();
  }
  function take() {
    wait = 0; const t = angT, gap = t - S.t, rate = Gy.read(S.R, (gap > St.beat * 1.6 ? Math.min(gap, 200) : St.beat) / 1000); S.t = t; S.raw.push([t, S.yaw, S.pit]); while (S.raw.length > 60) S.raw.shift();
    const o = St.add(S.yaw, S.pit, t, rate); if (!o) return; S.o = o;
    // A phone lying perfectly still can't be turning: whatever the sensor still reports is drift, so take it out again
    S.vmax = Math.max(S.vmax, o.raw); if (t - S.yt > 800) { const d = wrap(o.y - S.y0); if (S.vmax < (rate ? 1.5 : 4) && Math.abs(d) < .1) C.y = wrap(C.y + d); S.yt = t; S.y0 = o.y; S.vmax = 0; } aimNow(o);
  }
  function aimNow(o) {
    if (mode !== 'motion' || page !== 'play' && page !== 'test') return;
    if (page === 'play') { const d = o.p - C.p < low - (duck ? 7 : 13) ? 1 : 0; if (d !== duck) { duck = d; out.duck(duck); } if (duck) return; }
    // Pointing far past the left or right edge pulls the middle along, which quietly undoes drift
    const see = (y, p) => at(M, uv(y, p, C)); let q = see(o.y, o.p); for (let i = 0; i < 60 && Math.abs(q[0]) > 1.7 && page === 'play'; i++) { C.y = wrap(C.y + Math.sign(q[0]) * .5); q = see(o.y, o.p); }
    // For the big screen: when, where, how fast that changes a second, and how fast the speed itself changes
    let v = [o.vy, o.vp], w = [o.ay, o.ap]; if (S.tap && S.t - S.tap.t < 110) { const d = v.map((n, i) => n - S.tap.v[i]), n = hyp(...d), k = n > 40 ? 1 - 40 / n : 0; v = d.map((n, i) => S.tap.v[i] + n * k); w = w.map(n => n * k); } // for a blink after a tap, a small change of speed is only the nudge
    const r = see(o.y + .25, o.p), u = see(o.y, o.p + .25), m = [o.t, q[0], q[1]]; for (const [y, p] of [v, w]) for (const i of [0, 1]) m.push((r[i] - q[i]) * 4 * y + (u[i] - q[i]) * 4 * p); for (const i of [1, 2]) if (Math.abs(m[i]) > 1.6) { m[i] = clamp(m[i], -1.6, 1.6); m[i + 2] = m[i + 4] = 0; }
    ax = clamp(q[0], -1, 1); ay = clamp(q[1], -1, 1); S.hist.push([S.t, m, [o.vy, o.vp]]); while (S.hist.length > 40) S.hist.shift(); out.aim(ax, ay, m);
  }
  // A tap nudges the phone, so a shot goes on from where the hand was just before it, at the pace it had then. The big screen works out the exact spot.
  function pin() {
    const t = now(), h = S.hist.filter(h => t - h[0] >= 30).pop(); if (!h || t - h[0] > 400) return null; S.tap = { t, v: h[2] };
    const [, x, y, vx, vy] = h[1], k = Math.min(.07, (t - h[0]) / 1000); out.shot(h[1]); return [clamp(x + vx * k, -1, 1), clamp(y + vy * k, -1, 1)];
  }
  function send(x, y, force) { x = Math.round(x * 1000) / 1000; y = Math.round(y * 1000) / 1000; const t = now(); if (!force && (x === ax && y === ay || t - sentA < (self.NO_TILT ? 45 : 14))) return; ax = x; ay = y; sentA = t; out.aim(x, y); }
  function centre() { St.set(S.yaw, S.pit, S.t); C.y = S.yaw; C.p = S.pit; setM(M); S.hist = []; duck = 0; out.duck(0); ax = ay = 0; }
  // Must be called straight from a tap: iPhones only show the permission question then.
  async function ask() {
    if (self.NO_TILT) return 'here'; if (!isSecureContext) return 'secure'; const E = self.DeviceOrientationEvent; if (!E) return 'none';
    const F = self.DeviceMotionEvent; if (typeof E.requestPermission === 'function') { let r; const q = E.requestPermission(); try { F?.requestPermission?.().catch(() => {}); } catch {} try { r = await q; } catch { r = 'denied'; } if (r !== 'granted') return 'denied'; }
    if (!S.on) { S.on = true; addEventListener('deviceorientation', sensor); addEventListener('devicemotion', spun); } for (let i = 0; i < 30 && !S.t; i++) await new Promise(r => setTimeout(r, 50)); return S.t ? 'ok' : 'none';
  }
  const WHY = { here: 'Motion aiming only works on the website version, so here you aim with touch.', none: 'This phone isn’t sharing its motion sensor, so you’re set to touch.', secure: 'Motion aiming needs a secure (https) address, so you’re set to touch.', denied: 'Motion access is off, so you’re set to touch. To turn it on, close this page, open it again and choose Allow.' };

  /* ---------- setup pages ---------- */
  const HOLD = `<svg viewBox="0 0 300 130" aria-hidden="true" style="width:min(100%,300px);margin:0 auto"><rect x="196" y="8" width="96" height="62" rx="8" fill="#fff" stroke="${INK}" stroke-width="6"/><circle cx="244" cy="39" r="15" fill="#ff5a4d"/><circle cx="244" cy="39" r="6" fill="#fff"/><path d="M116 77 L212 47" stroke="${INK}" stroke-width="5" stroke-dasharray="3 12" stroke-linecap="round"/><g transform="rotate(-17 66 92)"><rect x="12" y="66" width="104" height="50" rx="11" fill="${INK}"/><rect x="18" y="72" width="92" height="38" rx="6" fill="#fff"/><rect x="22" y="77" width="28" height="28" rx="8" fill="#ff4d4d"/><rect x="55" y="80" width="11" height="22" rx="5" fill="#1f8fff"/><g fill="${SUN}" stroke="${INK}" stroke-width="2"><rect x="72" y="78" width="16" height="7" rx="3"/><rect x="91" y="78" width="16" height="7" rx="3"/><rect x="72" y="88" width="16" height="7" rx="3"/><rect x="91" y="88" width="16" height="7" rx="3"/><rect x="72" y="98" width="16" height="7" rx="3"/><rect x="91" y="98" width="16" height="7" rx="3"/></g></g></svg>`;
  const target = '<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46" fill="#fff"/><circle cx="50" cy="50" r="34" fill="#ff5a4d"/><circle cx="50" cy="50" r="21" fill="#fff"/><circle cx="50" cy="50" r="9" fill="#ff5a4d"/></svg>';
  const map = (k, L) => `<svg viewBox="0 0 160 90" aria-hidden="true"><rect x="4" y="4" width="152" height="82" rx="10" fill="#fff" stroke="${INK}" stroke-width="6"/>${L.map(([x, y], i) => `<circle cx="${80 + x * 72}" cy="${45 + y * 37}" r="${i === k ? 11 : 6}" fill="${i < k ? '#3fae5a' : i === k ? '#ff5a4d' : '#d8d2c4'}" stroke="${INK}" stroke-width="${i === k ? 4 : 2}"/>`).join('')}</svg>`, dots = (k, n) => `<p aria-label="${k + 1} of ${n}">${k + 1} of ${n}</p>`;
  const b = (k, t, m) => `<button data-b="${k}"${m ? ' class="main"' : ''}>${t}</button>`; const slow = () => out.slow?.() ? '<p><b>The connection to the big screen is slow right now.</b> Put the phone and the computer on the same Wi\u2011Fi, close to the router.</p>' : ''; let P = [], shots = [], hits = 0, stillT = 0, stillF = 0; const NAME = ['middle', 'top left', 'top right', 'bottom right', 'bottom left'], state = () => out.state(ready, lk, cal);
  function go(p) {
    page = p; const play = p === 'play'; mag.hidden = barEl.hidden = trg.hidden = !play; barEl.classList.toggle('two', mode !== 'motion'); panel.hidden = play; recentre.hidden = mode !== 'motion';
    root.classList.toggle('cal', /^(still|spot|test)$/.test(p)); cal = p === 'still' ? [1, 0, 0] : p === 'spot' ? [2, P.length, 0] : p === 'test' ? [3, shots.length, 0] : p === 'score' ? [4, 0, hits] : [0, 0, 0];
    if (play) ready = 1; state(); if (play) { if (mode === 'touch') send(ax, ay, 1); spin(); return; } if (duck) { duck = 0; out.duck(0); } out.fire(0, 1);
    panel.innerHTML = p === 'start' ? `${HOLD}<h2>Your phone is the blaster</h2><p>Point its top edge at the big screen. Hold it flat like a TV remote, or sideways like a toy blaster.</p>${self.NO_TILT ? '' : b('motion', 'Turn on aiming', 1)}${b('touch', self.NO_TILT ? 'Start, aim with touch' : 'Aim with touch instead', self.NO_TILT)}${b('look', 'Choose your look')}`
      : p === 'wait' ? '<h2>One moment…</h2><p>If your phone asks about motion, choose Allow.</p>'
      : p === 'choose' ? `<h2>Calibrate your aim</h2><p>Sit where you’ll play. It takes about 20 seconds and makes your shots land where you point.</p>${b('still', 'Start calibration', 1)}${b('centre', 'Same seat as last time')}`
      : p === 'still' ? `<div class="tap">${HOLD}<h2>Point at the big screen and keep still</h2><p>Hold it the way you’ll play.</p><div class="fill"><i></i></div></div>`
      : p === 'spot' ? `<div class="tap" data-b="taps">${map(P.length, SPOTS)}<h2>Aim at the ${NAME[P.length]} target, then tap</h2><p>${note || 'Look along the phone like a pointer. Tap anywhere here.'}</p>${dots(P.length, 5)}</div>`
      : p === 'test' ? `<div class="tap" data-b="tapt">${map(shots.length, TEST)}<h2>Test shots: hit the ${tgt()}</h2><p>Use your crosshair on the big screen. Tap to fire.</p>${dots(shots.length, 5)}</div>`
      : p === 'score' ? `<h2 class="num">${hits}%</h2><h2>${hits >= 95 ? 'Dead-on accurate' : hits >= 88 ? 'Close, but it can be better' : 'Let’s line that up again'}</h2><p>${hits >= 95 ? 'That is how close your test shots landed. If the crosshair ever wanders, point at the middle and tap Recentre.' : 'For 95% or more, stay in one spot, keep your wrist still and take your time on each target.'}</p>${slow()}${hits >= 95 ? b('play', 'Play', 1) + b('still', 'Calibrate again') : b('still', 'Calibrate again', 1) + b('play', 'Play anyway')}`
      : p === 'centre' ? `<div class="tap" data-b="tapc">${target}<h2>Point at the middle of the big screen</h2><p>Hold it there and tap here.</p></div>${b('still', 'Do the full calibration')}`
      : p === 'look' ? `<canvas class="face" width="300" height="300"></canvas>${LOOK.map(([n, L], i) => `<div class="row"><b>${n}</b><div>${L.map((v, j) => v[0] === '#' ? `<button data-l="${i},${j}" aria-label="${n} ${j + 1}" aria-pressed="${lk[i] === j}" style="background:${v}"></button>` : `<button data-l="${i},${j}" aria-pressed="${lk[i] === j}">${v}</button>`).join('')}</div></div>`).join('')}${b('lookok', 'Done', 1).replace('main', 'main stay')}`
      : p === 'why' ? `<h2>Aim with touch</h2><p>${note}</p><p>Slide on the bullets to aim and press Fire to shoot.</p>${b('play', 'Got it', 1)}`
      : `<h2>Blaster setup</h2>${slow()}${mode === 'motion' ? b('still', 'Calibrate again') + b('centre', 'Just point at the middle again') + b('touch', 'Aim with touch') : self.NO_TILT ? '' : b('motion', 'Aim by pointing the phone')}${b('look', 'Change your look')}${b('play', 'Back to the game', 1)}`;
    if (p === 'still') { stillT = 0; stillF = now(); requestAnimationFrame(steady); }
    if (p === 'look') portrait(panel.querySelector('.face').getContext('2d'));
  }
  // Step 1: wait for a second of steady pointing
  let sl = 0; function steady() { if (page !== 'still') { sl = 0; return; } requestAnimationFrame(steady); const t = now(), dt = sl ? Math.min(.1, (t - sl) / 1000) : 0; sl = t; const w = spread(350); stillT = clamp(stillT + (w !== null && w < 1.6 ? dt : -dt * .7), 0, 1); const f = panel.querySelector('.fill i'); if (f) f.style.width = stillT * 100 + '%'; if (stillT >= 1 || t - stillF > 9000) { sl = 0; fx('ready'); P = []; note = ''; go('spot'); } }
  const recent = (from, to) => { const t = now(); return S.raw.filter(h => t - h[0] <= from && t - h[0] >= to); }, spread = ms => { const L = recent(ms, 0); if (L.length < 4) return null; const y = L.map(h => wrap(h[1] - L[0][1])), p = L.map(h => h[2]); return Math.max(Math.max(...y) - Math.min(...y), Math.max(...p) - Math.min(...p)); };
  // Where the phone pointed just before the finger landed, averaged so a small wobble doesn't count
  const sample = () => { let L = recent(300, 45); if (L.length < 3) L = S.raw.slice(-3); if (!L.length) return null; const y0 = L[0][1]; return { yaw: wrap(y0 + L.reduce((a, h) => a + wrap(h[1] - y0), 0) / L.length), pit: L.reduce((a, h) => a + h[2], 0) / L.length }; };
  let tapLock = 0; panel.addEventListener('pointerdown', e => {
    const k = e.target.closest('.tap')?.dataset.b; if (!k) return; e.preventDefault(); wake(); if (now() < tapLock) return; tapLock = now() + 350; if (k === 'tapc') { centre(); fx('ready'); return go('play'); }
    if (k === 'taps') {
      const q = sample(), w = spread(260); if (!q) return; if (w !== null && w > 4) { note = 'That was a bit shaky. Hold it steady on the target, then tap.'; fx('click'); return go('spot'); }
      const [x, y] = SPOTS[P.length], m = P[0], far = m && (Math.sign(wrap(q.yaw - m.yaw)) !== Math.sign(x) || Math.sign(m.pit - q.pit) !== Math.sign(y) || Math.abs(wrap(q.yaw - m.yaw)) < 2.5 || Math.abs(q.pit - m.pit) < 1.2); if (far) { note = `That didn’t look like the ${NAME[P.length]}. Aim at the red target and tap again.`; fx('click'); return go('spot'); }
      P.push({ ...q, x, y }); note = ''; fx('pop'); fx('ding', 1 + P.length * .1); if (P.length < 5) return go('spot');
      const F = fit(P); if (!F || F.err > .16 || !(F.M[0] > .6) || !(F.M[4] < -.6)) { P = []; note = 'Those targets didn’t line up. Stay in one spot and let’s try again.'; return go('spot'); }
      C.y = F.C.y; C.p = F.C.p; setM(F.M); S.hist = []; St.set(S.yaw, S.pit, S.t); set('ca-cal', JSON.stringify(F.M.map(v => Math.round(v * 1e4) / 1e4))); shots = []; return go('test');
    }
    if (k === 'tapt') { const o = pin() || [ax, ay], [x, y] = TEST[shots.length], miss = hyp((o[0] - x) / 2, (o[1] - y) * 9 / 32) * 100; shots.push(miss); Buzz.hit(26); fx('pop'); fx(miss < 5 ? gm.retro ? 'bit' : 'splat' : 'thud');
      if (shots.length < 5) return go('test'); hits = Math.round(clamp(100 - shots.reduce((a, v) => a + v, 0) / 5, 0, 100)); fx(hits >= 95 ? 'gold' : 'dizzy'); go('score'); }
  });
  root.addEventListener('click', async e => {
    const l = e.target.closest('[data-l]'); if (l) { const [i, j] = l.dataset.l.split(',').map(Number); lk = [...lk]; lk[i] = j; for (const q of l.parentNode.children) q.setAttribute('aria-pressed', q === l); portrait(panel.querySelector('.face').getContext('2d')); set('ca-look', JSON.stringify(lk)); return state(); }
    const k = e.target.closest('button[data-b]')?.dataset.b; if (!k) return; wake();
    if (k === 'motion') { const p = ask(); go('wait'); const r = await p; if (r === 'ok') { mode = 'motion'; go(saved[0] || M !== GUESS ? 'choose' : 'still'); } else { mode = 'touch'; note = WHY[r]; go('why'); } }
    else if (k === 'touch') { mode = 'touch'; go('play'); } else if (k === 'centre') { if (page === 'play') { centre(); fx('ready'); } else go('centre'); }
    else if (k === 'look') { back = page; go('look'); } else if (k === 'lookok') { const x = back === 'out'; go(x ? mode ? 'play' : 'start' : back || 'start'); if (x) looked(); } else if (k === 'load') { if (now() - ldT > 900) reload(); } else go(k);
  });

  /* ---------- trigger ---------- */
  let am = guns[0].mag, gun = 0, hearts = 5, rl = 0, tapAt = 0, cd = 0, live = 0, flying = [], recoil = 0, held = 0, dry = 0, fillT = -9, auto = 0, ouch = 0, sizeN = 0; const F = new Map();
  function reload() { if (!live || gun || am >= guns[0].mag) return; out.act('load'); fx('reload'); }
  function shot(t) { cd = t + guns[gun].cd * 1000 * (hack() ? .6 : 1); recoil = 1; tapAt = t; const i = guns[gun].mag - am; if (!hack()) am--; flying.push({ i, t }); if (flying.length > 12) flying.shift(); fx((gm.fxn || DEF)[gun]); Buzz.hit([26, 45, 16, 70][gun] || 26, gun === 3 ? 2 : 1); }
  function pull() {
    const t = now(); if (mode === 'motion' && !duck) pin();
    held++; out.fire(1); if (!live || hearts <= 0 || rl || duck || t < cd) return; if (am > 0 || hack()) shot(t); else { dry = t; fx('click'); }
  }
  const letGo = () => { held = Math.max(0, held - 1); if (!held) out.fire(0); };
  mag.addEventListener('pointerdown', e => { if (!Buzz.ios) e.preventDefault(); wake(); try { mag.setPointerCapture(e.pointerId); } catch {} const f = { x: e.clientX, y: e.clientY, t: now(), d: 0, fire: mode === 'motion' || F.size > 0 }; F.set(e.pointerId, f); if (f.fire) pull(); });
  mag.addEventListener('pointermove', e => { const f = F.get(e.pointerId); if (!f || f.fire) return; const w = Math.min(mag.clientWidth, 380), dx = e.clientX - f.x, dy = e.clientY - f.y; f.d += hyp(dx, dy); f.x = e.clientX; f.y = e.clientY; if (f.d > 6) { S.px = clamp((S.px ?? ax) + dx / w * 2.5, -1, 1); S.py = clamp((S.py ?? ay) + dy / w * 4.4, -1, 1); send(S.px, S.py); } });
  const end = e => { const f = F.get(e.pointerId); if (!f) return; F.delete(e.pointerId); if (f.fire) return letGo(); if (S.px !== undefined) send(S.px, S.py, 1); if (e.type === 'pointerup' && now() - f.t < 260 && f.d < 12) { pull(); setTimeout(letGo, 50); } }; mag.addEventListener('pointerup', end); mag.addEventListener('pointercancel', end);
  const T = new Set(); trg.addEventListener('pointerdown', e => { if (!Buzz.ios) e.preventDefault(); wake(); if (T.size) return; T.add(e.pointerId); try { trg.setPointerCapture(e.pointerId); } catch {} trg.classList.add('on'); pull(); });
  const up = e => { if (T.delete(e.pointerId)) { trg.classList.remove('on'); letGo(); } }; trg.addEventListener('pointerup', up); trg.addEventListener('pointercancel', up);
  // iPhones buzz only for touches the page leaves alone (buzz.js); there the style rules alone stop scrolling and zooming
  for (const el of [mag, trg]) { el.dataset.buzz = ''; if (!Buzz.ios) for (const t of ['touchstart', 'touchmove']) el.addEventListener(t, e => e.preventDefault(), { passive: false }); }
  const feel = () => { for (const el of [mag, trg]) Buzz.rest(el, !!guns[gun].auto); }; // held-down guns buzz while the finger rests
  // Reload on touch down, so it works while the other thumb is still on Fire
  let ldT = 0; barEl.addEventListener('pointerdown', e => { if (e.target.closest('[data-b=load]')) { ldT = now(); wake(); reload(); } });

  /* ---------- the ammo picture ---------- */
  const rr = (c, x, y, w, h, r, f) => { c.fillStyle = f; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
  function dart(c, x, y, w, h, g, ghost) { // a foam dart, pointing up
    if (gm.retro) return cellOf(c, x, y, w, h, g, ghost);
    const T = ['#ff6a4d', '#ff8d3a', '#ff6a4d', '#ff5a7a'][g], B = [SUN, '#ff9fb5', '#8fd0ff', '#9fe39a'][g], o = Math.max(1.5, w * .07); c.save(); c.translate(x, y); if (ghost) { c.globalAlpha = .22; rr(c, 0, 0, w, h, w * .46, INK); c.restore(); return; }
    rr(c, 0, 0, w, h, w * .46, INK); c.save(); c.beginPath(); c.roundRect(o, o, w - o * 2, h - o * 2, w * .42); c.clip(); c.fillStyle = B; c.fillRect(0, 0, w, h); c.fillStyle = T; c.fillRect(0, 0, w, h * .36); c.fillStyle = INK; c.fillRect(0, h * .36, w, o); c.fillStyle = '#ffffff70'; c.fillRect(w * .16, 0, w * .13, h); c.fillStyle = '#0000001f'; c.fillRect(w * .8, 0, w, h); c.restore();
    if (w > 26) { const e = h * .56; c.fillStyle = INK; for (const q of [-1, 1]) { c.beginPath(); c.ellipse(w / 2 + q * w * .17, e, w * .06, w * .085, 0, 0, TAU); c.fill(); } c.strokeStyle = INK; c.lineWidth = w * .05; c.lineCap = 'round'; c.beginPath(); c.arc(w / 2, e + w * .08, w * .1, .3, Math.PI - .3); c.stroke(); c.fillStyle = '#ff8fa6a0'; for (const q of [-1, 1]) { c.beginPath(); c.arc(w / 2 + q * w * .29, e + w * .12, w * .06, 0, TAU); c.fill(); } } c.restore();
  }
  function cellOf(c, x, y, w, h, g, ghost) { // a chunky pixel battery for the retro game
    const u = Math.max(1, Math.round(w / 9)), B = [SUN, '#58c8ff', '#ff9a3a', '#ff5a6e'][g]; w = Math.round(w / u) * u; h = Math.round(h / u) * u; x = Math.round(x); y = Math.round(y); const q = (a, b, p, r, f) => { c.fillStyle = f; c.fillRect(x + a, y + b, p, r); };
    if (ghost) { q(0, u * 2, w, h - u * 2, '#ffffff14'); return; } q(u * 2, 0, w - u * 4, u * 2, '#e8e6f5'); q(0, u * 2, w, h - u * 2, '#0a0620'); q(u, u * 3, w - u * 2, h - u * 4, B); q(u, u * 3, u, h - u * 4, '#ffffffa0'); q(w - u * 2, u * 3, u, h - u * 4, '#00000040'); q(u, h * .72, w - u * 2, u * 2, '#ffffff'); if (w > 24) { const e = Math.round(h * .45); q(u * 2, e, u, u * 2, '#1b1038'); q(w - u * 3, e, u, u * 2, '#1b1038'); q(u * 3, e + u * 3, w - u * 6, u, '#1b1038'); }
  }
  const word = (c, t, x, y, z, col) => { if (gm.retro) { t = t.toUpperCase(); z *= .86; } c.font = gm.retro ? '800 ' + z + 'px ui-monospace,Menlo,Consolas,monospace' : z + 'px "Lilita One",Figtree,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = z * .22; c.strokeStyle = INK; c.strokeText(t, x, y); c.fillStyle = col; c.fillText(t, x, y); };
  function heart(c, x, y, r, col) { c.fillStyle = col; c.beginPath(); c.moveTo(x, y + r); c.bezierCurveTo(x - r * 1.9, y - r * .3, x - r * .9, y - r * 1.5, x, y - r * .5); c.bezierCurveTo(x + r * .9, y - r * 1.5, x + r * 1.9, y - r * .3, x, y + r); c.fill(); }
  let raf = 0, lastF = 0, drawn = ''; const spin = () => { if (!raf) { lastF = now(); raf = requestAnimationFrame(frame); } };
  function frame() {
    raf = 0; if (root.hidden || page !== 'play') return; raf = requestAnimationFrame(frame); const t = now(), dt = Math.min(.1, (t - lastF) / 1000), key = [page, gun, am, hearts, rl, duck, live, hack(), hits].join(); if (dt < .048 && key === drawn && !held && recoil <= 0 && ouch <= 0 && !flying.length && (t - fillT) / 1000 > .6) return; /* nothing moves: 20 pictures a second are enough */ drawn = key; lastF = t; recoil = Math.max(0, recoil - dt * 7); ouch = Math.max(0, ouch - dt * 2);
    const G = guns[gun]; if (held && live && t >= cd && !rl && !duck && hearts > 0 && (G.auto || hack()) && (am > 0 || hack())) shot(t);
    const r = Math.min(2, devicePixelRatio || 1), w = mag.clientWidth, h = mag.clientHeight; if (!w || !h) return; if (cv.width !== Math.round(w * r) || cv.height !== Math.round(h * r)) { cv.width = Math.round(w * r); cv.height = Math.round(h * r); } const c = cv.getContext('2d'); c.setTransform(r, 0, 0, r, 0, 0); c.clearRect(0, 0, w, h);
    if (ouch > 0) { c.fillStyle = `rgba(255,90,77,${ouch * .6})`; c.fillRect(0, 0, w, h); }
    if (!gm.retro) for (let i = 0; i < 5; i++) { heart(c, 26 + i * 27, 27, 12, INK); heart(c, 26 + i * 27, 26.5, 8.5, i < hearts ? '#ff5f7a' : '#ffffff50'); } if (gm.retro) word(c, G.n, w / 2, 30, 24, '#8ff5ff'); else { c.font = '22px "Lilita One",Figtree,sans-serif'; word(c, G.n, w - 18 - c.measureText(G.n).width / 2, 27, 22, '#fff'); }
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
  return { look: () => lk, look2() { go('look'); back = 'out'; }, ready: () => ready, get mode() { return mode; },
    // o = what the big screen says this player has: [ammo, magazine, weapon, hearts, reloading, just hit]
    update(o, on, g) { if (g && g !== gm) { gm = g; guns = g.GUNS; gun = 0; am = guns[0].mag; rl = 0; hearts = 5; flying = []; root.classList.toggle('px', !!g.retro); } if (on && !live) { am = guns[0].mag; gun = 0; flying = []; } live = on ? 1 : 0; if (Array.isArray(o)) { const g = clamp(o[2] | 0, 0, guns.length - 1), q = clamp(o[0] | 0, 0, guns[g].mag); if (g !== gun) { gun = g; am = q; fillT = now(); fx('gold'); } else if (q > am && (now() - tapAt > 500 || q - am > 3 && rl) || q < am && now() - tapAt > 500) { if (q - am > 2) { fillT = now(); fx('ready'); } am = q; } if (!o[4] && rl) { am = q; fillT = now(); fx('ready'); } rl = o[4] ? 1 : 0; if (o[3] < hearts) { ouch = 1; fx(gm.retro ? 'zapped' : 'ouch'); Buzz.hit([70, 40, 70], 3); } hearts = o[3] | 0; } else if (!on) { hearts = 5; rl = 0; am = guns[0].mag; gun = 0; } feel(); if (page === 'play') spin(); },
    stop() { F.clear(); T.clear(); trg.classList.remove('on'); held = 0; if (duck) { duck = 0; } } };
};
