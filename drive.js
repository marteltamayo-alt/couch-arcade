// Open road, part 1: everything a driver touches. Tilt sensor, calibration, pedals, settings.
// Used on the phone when it steers the big screen, and by the 3D game itself when played on one device.
(globalThis.MV ||= {}).drive = 5;
const Drive = (() => {
  const store = { get(k, d) { try { return { ...d, ...JSON.parse(localStorage.getItem(k) || '{}') }; } catch { return { ...d }; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };
  const DEF = { steer: 'tilt', sens: 1, dead: 2, smooth: 35, auto: false, assist: true, view: 'cockpit', units: 'kmh', time: 'auto', traffic: 'normal', shake: true, quality: 'auto', vol: 80 };
  const set = store.get('ca-road', DEF);
  if (self.NO_TILT) set.steer = 'touch';
  const save = () => store.set('ca-road', set);
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v, D = 180 / Math.PI;
  const MODES = [
    { id: 'race', name: 'Race', how: 'Side by side on one course. First to the finish line wins.', split: 1 },
    { id: 'endless', name: 'Endless highway', how: 'Weave through traffic and go as far as you can.' },
    { id: 'trial', name: 'Time trial', how: 'One course, three checkpoints, fastest time wins.' },
    { id: 'free', name: 'Free drive', how: 'No damage and no clock. Just practise.' },
    { id: 'challenge', name: 'Challenge', how: 'Every kilometre gets faster, busier and harder.' }];
  const COURSES = [
    { id: 'harbour', name: 'Roxas Boulevard', len: 2400, seed: 11, tight: 1 / 230, time: 'day' },
    { id: 'pine', name: 'Tagaytay ridge', len: 3200, seed: 27, tight: 1 / 150, time: 'sunset' },
    { id: 'night', name: 'EDSA at midnight', len: 4000, seed: 43, tight: 1 / 185, time: 'night' }];
  const I = {
    centre: '<circle cx="12" cy="12" r="8"/><path d="M12 1v6M12 17v6M1 12h6M17 12h6"/>', pause: '<path d="M8 4v16M16 4v16" stroke-width="4"/>', play: '<path d="M7 4l13 8-13 8z" fill="currentColor"/>',
    restart: '<path d="M4 12a8 8 0 1 0 3-6.2M4 3v5h5"/>', settings: '<path d="M3 7h10M19 7h2M3 17h2M11 17h10"/><circle cx="16" cy="7" r="3"/><circle cx="8" cy="17" r="3"/>', view: '<path d="M3 8h4l2-3h6l2 3h4v11H3z"/><circle cx="12" cy="13" r="3.4"/>', exit: '<path d="M5 5l14 14M19 5L5 19"/>' };
  const icon = k => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${I[k]}</svg>`;
  const WHEEL = `<svg viewBox="0 0 200 200"><g class="w"><circle cx="100" cy="100" r="82" fill="none" stroke="#1d1a16" stroke-width="26"/><circle cx="100" cy="100" r="82" fill="none" stroke="#4a443b" stroke-width="16"/><path d="M27 92h146l-6 22q-34 2-46 24l-6 43h-30l-6-43q-12-22-46-24z" fill="#1d1a16"/><circle cx="100" cy="112" r="24" fill="#4a443b"/><path d="M93 6h14v24H93z" fill="#f0443a"/></g></svg>`;

  /* ---------- tilt ---------- */
  // Gravity direction in the phone's own frame, from deviceorientation. Unlike raw angles this has no
  // jumps when the phone is upright, and it has the same sign on iPhone and Android.
  const tilt = { on: false, ready: false, neutral: 0, up: null, t: 0, hist: [], out: 0, last: 0, rotated: false };
  function sensor(e) {
    if (e.beta === null || e.gamma === null) return;
    const b = e.beta / D, g = e.gamma / D;
    tilt.up = [-Math.cos(b) * Math.sin(g), Math.sin(b), Math.cos(b) * Math.cos(g)]; tilt.t = performance.now();
    tilt.hist.push([tilt.t, raw()]); while (tilt.hist.length > 90 || tilt.hist[0][0] < tilt.t - 900) tilt.hist.shift();
  }
  const screenAngle = () => ((screen.orientation && typeof screen.orientation.angle === 'number' ? screen.orientation.angle : window.orientation || 0) + (tilt.rotated ? 90 : 0)) / D;
  // Degrees turned like a steering wheel; right is positive.
  function raw() {
    if (!tilt.up) return 0; const a = screenAngle(), [x, y, z] = tilt.up;
    const r = x * Math.cos(a) - y * Math.sin(a), u = x * Math.sin(a) + y * Math.cos(a);
    return Math.atan2(-r, Math.hypot(u, z)) * D;
  }
  const live = () => tilt.on && performance.now() - tilt.t < 1500;
  function recent(ms) { const n = performance.now(), v = tilt.hist.filter(h => n - h[0] <= ms).map(h => h[1]); if (!v.length) return null; const m = v.reduce((a, b) => a + b, 0) / v.length; return { mean: m, spread: Math.max(...v) - Math.min(...v), n: v.length }; }
  function centre() { const r = recent(300); if (!r) return false; tilt.neutral = r.mean; tilt.out = 0; tilt.ready = true; return true; }
  // Must be called straight from a tap: iPhones only show their permission prompt then.
  async function ask() {
    if (self.NO_TILT) return 'here';
    if (!('DeviceOrientationEvent' in window)) return 'none';
    if (!self.isSecureContext) return 'secure';
    if (live()) return 'ok';
    if (typeof DeviceOrientationEvent.requestPermission === 'function') { try { if (await DeviceOrientationEvent.requestPermission() !== 'granted') return 'denied'; } catch { return 'denied'; } }
    if (!tilt.on) { tilt.on = true; addEventListener('deviceorientation', sensor); }
    for (let i = 0; i < 24 && !tilt.up; i++) await new Promise(r => setTimeout(r, 50));
    return tilt.up ? 'ok' : 'none';
  }
  const WHY = { here: 'Tilt steering only works on the website version. Use touch steering here.', none: 'This device has no tilt sensor the browser can read. Use touch steering.', secure: 'Tilt needs a secure (https) address. Use touch steering.', denied: 'Motion access is off. Use touch steering, or allow Motion access for this site and reload the page.' };
  const FULL = 42; // degrees of wheel for full lock at sensitivity 1
  function shape(a) { const m = Math.abs(a); if (m <= set.dead) return 0; return clamp(Math.sign(a) * (m - set.dead) / (FULL / set.sens - set.dead), -1, 1); }
  function tiltSteer() {
    const n = performance.now(), dt = Math.min(.1, (n - tilt.last) / 1000); tilt.last = n; if (!live()) return tilt.out *= .9;
    const tau = set.smooth / 100 * .3; tilt.out += (shape(raw() - tilt.neutral) - tilt.out) * (tau < .005 ? 1 : 1 - Math.exp(-dt / tau)); return Math.abs(tilt.out) < .004 ? 0 : tilt.out;
  }

  /* ---------- landscape ---------- */
  // Phones locked to portrait still get a landscape game: the overlay turns itself sideways.
  function fit(el) {
    const w = innerWidth, h = innerHeight, phone = matchMedia('(pointer:coarse)').matches && Math.min(screen.width, screen.height) < 600, rot = phone && h > w;
    tilt.rotated = rot; el.style.width = (rot ? h : w) + 'px'; el.style.height = (rot ? w : h) + 'px'; el.style.transform = rot ? `translateX(${w}px) rotate(90deg)` : 'none';
    el.classList.toggle('rot', rot); el.classList.toggle('wide', phone); el.classList.toggle('low', (rot ? w : h) < 520);
    return { w: rot ? h : w, h: rot ? w : h, rot };
  }
  // A point on the page, in the overlay's own (possibly turned) coordinates.
  const local = e => tilt.rotated ? [e.clientY, innerWidth - e.clientX] : [e.clientX, e.clientY];
  const landscape = () => { try { const r = document.documentElement.requestFullscreen?.(); (r || Promise.resolve()).then(() => screen.orientation?.lock?.('landscape')).catch(() => {}); } catch {} };

  /* ---------- pedals, steering pad, buttons ---------- */
  function controls(root, onCmd) {
    const el = document.createElement('div'); el.style.display = 'contents';
    el.innerHTML = `<div class="slide" aria-label="Steering. Slide left or right"><i></i></div><div class="ped brk">Brake</div><div class="ped gas">Gas</div><div class="mini"><i></i></div>
     <div class="tools"><button data-c="centre" aria-label="Recalibrate tilt" title="Recalibrate">${icon('centre')}</button><button data-c="view" aria-label="Change camera view" title="Change view (V)">${icon('view')}</button><button data-c="pause" aria-label="Pause" title="Pause">${icon('pause')}</button><button data-c="restart" aria-label="Restart" title="Restart">${icon('restart')}</button><button data-c="settings" aria-label="Settings" title="Settings">${icon('settings')}</button><button data-c="exit" aria-label="Exit" title="Exit">${icon('exit')}</button></div>`;
    root.append(el);
    const q = s => el.querySelector(s), st = { gas: 0, brk: 0, x: 0 }, slide = q('.slide'), knob = q('.slide i');
    for (const k of ['gas', 'brk']) { const p = q('.' + k), ids = new Set(), up = e => { ids.delete(e.pointerId); if (!ids.size) { st[k] = 0; p.classList.remove('on'); } };
      p.onpointerdown = e => { ids.add(e.pointerId); try { p.setPointerCapture(e.pointerId); } catch {} st[k] = 1; p.classList.add('on'); }; p.onpointerup = p.onpointercancel = up; }
    let sp = null, sx = 0; const mv = e => { const w = slide.clientWidth * .36; st.x = clamp((local(e)[0] - sx) / w, -1, 1); knob.style.transform = `translateX(${st.x * w}px)`; };
    slide.onpointerdown = e => { if (sp !== null) return; sp = e.pointerId; try { slide.setPointerCapture(sp); } catch {} const r = slide.getBoundingClientRect(); sx = tilt.rotated ? r.top + r.height / 2 : r.left + r.width / 2; mv(e); };
    slide.onpointermove = e => { if (e.pointerId === sp) mv(e); };
    const rel = e => { if (e && e.pointerId !== sp) return; sp = null; st.x = 0; knob.style.transform = ''; }; slide.onpointerup = slide.onpointercancel = rel;
    for (const t of ['touchstart', 'touchmove']) for (const s of ['.slide', '.gas', '.brk']) q(s).addEventListener(t, e => e.preventDefault(), { passive: false });
    q('.tools').onclick = e => { const b = e.target.closest('[data-c]'); if (b) { b.blur(); onCmd(b.dataset.c); } };
    const useTilt = () => set.steer === 'tilt' && tilt.ready && !self.NO_TILT;
    return {
      get() { const t = useTilt(), x = t ? tiltSteer() : st.x; q('.mini i').style.left = 50 + x * 46 + '%'; return { x, b: st.brk, g: st.brk ? 0 : st.gas || (set.auto ? 1 : 0) }; },
      mode() { const t = useTilt(); root.classList.toggle('tilt', t); root.classList.toggle('touch', !t); q('[data-c=centre]').hidden = !t; q('.gas').textContent = set.auto ? 'Gas (auto)' : 'Gas'; },
      tools(list) { for (const b of el.querySelectorAll('.tools button')) if (b.dataset.c !== 'centre') b.hidden = !list.includes(b.dataset.c); },
      rest() { st.gas = st.brk = 0; rel(); for (const p of el.querySelectorAll('.ped')) p.classList.remove('on'); }
    };
  }

  /* ---------- panels ---------- */
  function panel(root, html, onCmd, small) {
    root.querySelector('.panel')?.remove(); if (!html) return null;
    const p = document.createElement('div'); p.className = 'panel'; p.innerHTML = `<div class="box${small ? ' s' : ''}">${html}</div>`; root.append(p);
    p.onclick = e => { const b = e.target.closest('[data-c]'); if (b) onCmd(b.dataset.c, b); }; return p;
  }
  const btn = (c, t, lite) => `<button data-c="${c}"${lite ? ' class="lite"' : ''}>${t}</button>`;
  const html = {
    menu: (o = {}) => `<div class="top"><h2>Open Road</h2>${btn('settings', 'Settings', 1)}${btn('exit', 'Exit', 1)}</div>${o.note ? `<p>${o.note}</p>` : ''}<div class="modes">${MODES.filter(m => !m.split || o.split === 1).map(m => `<button class="mode${m.split ? ' wide' : ''}" data-c="${m.id === 'trial' ? 'courses' : m.id === 'race' ? 'courses:race' : 'start:' + m.id}"><b>${m.name}</b><span>${m.how}</span>${o.best?.[m.id] ? `<em>${o.best[m.id]}</em>` : ''}</button>`).join('')}</div>${o.next || o.split === 0 || o.split === 1 ? `<div class="row">${o.split === 1 ? btn('split', 'One at a time', 1) : o.split === 0 ? btn('split', 'Race together', 1) : ''}${o.next ? btn('next', o.split === 1 ? 'Swap players' : 'Change driver', 1) : ''}</div>` : ''}`,
    courses: (o = {}) => `<div class="top"><h2>${o.race ? 'Race' : 'Time trial'}</h2>${btn('modes', 'Back', 1)}</div><div class="modes">${COURSES.map(c => `<button class="mode" data-c="start:${o.race ? 'race' : 'trial'}:${c.id}"><b>${c.name}</b><span>${(c.len / 1000).toFixed(1)} km</span>${!o.race && o.best?.[c.id] ? `<em>${o.best[c.id]}</em>` : ''}</button>`).join('')}</div>`,
    pause: () => `<h2>Paused</h2><div class="row">${btn('resume', 'Resume')}${btn('restart', 'Restart', 1)}${btn('settings', 'Settings', 1)}${btn('modes', 'Change mode', 1)}${btn('exit', 'Exit', 1)}</div>`
  };
  // where: 'phone' = steering another screen, 'pc' = no touch, 'solo' = everything on this device
  function settings(root, where, done) {
    const rng = (k, t, a, b, s, f) => `<label><span>${t}<output id="o-${k}">${f(set[k])}</output></span><input type="range" id="s-${k}" min="${a}" max="${b}" step="${s}" value="${set[k]}"></label>`,
      sel = (k, t, o) => `<label>${t}<select id="s-${k}">${Object.entries(o).map(([v, n]) => `<option value="${v}"${set[k] === v ? ' selected' : ''}>${n}</option>`).join('')}</select></label>`,
      chk = (k, t) => `<label class="chk"><input type="checkbox" id="s-${k}"${set[k] ? ' checked' : ''}>${t}</label>`;
    const F = { sens: v => (+v).toFixed(1) + '×', dead: v => v + '°', smooth: v => v + '%', vol: v => v + '%' };
    const p = panel(root, `<div class="top"><h2>Settings</h2>${btn('done', 'Done')}</div><div class="set"><h3>Controls</h3>
     ${where !== 'pc' ? sel('steer', 'Steering', { tilt: 'Tilt the phone', touch: 'Slide with your thumb' }) + rng('sens', 'Tilt sensitivity', .5, 2.5, .1, F.sens) + rng('dead', 'Tilt dead zone', 0, 10, .5, F.dead) + rng('smooth', 'Tilt smoothing', 0, 100, 5, F.smooth) : '<p style="grid-column:1/-1">Arrow keys or WASD to drive, Space for the handbrake, V to change the camera, P to pause, R to restart.</p>'}
     ${chk('auto', 'Accelerate automatically')}${where !== 'phone' ? chk('assist', 'Steering help on curves') : ''}
     ${where !== 'phone' ? '<h3>Road and picture</h3>' + sel('view', 'Camera', { cockpit: 'First person, driver\u2019s seat', chase: 'Third person, behind the car' }) + sel('units', 'Speed in', { kmh: 'km/h', mph: 'mph' }) + sel('time', 'Time of day', { auto: 'Set by the mode', day: 'Day', sunset: 'Sunset', night: 'Night' }) + sel('traffic', 'Free drive traffic', { off: 'None', light: 'Light', normal: 'Normal', heavy: 'Heavy' }) + sel('quality', 'Picture quality', { auto: 'Automatic', high: 'High', low: 'Low (smoother)' }) + rng('vol', 'Volume', 0, 100, 5, F.vol) + chk('shake', 'Camera shake') : ''}</div>`, c => { if (c === 'done') { p.remove(); done(); } });
    p.oninput = p.onchange = e => { const k = e.target.id.slice(2); if (!(k in DEF)) return; set[k] = e.target.type === 'checkbox' ? e.target.checked : e.target.type === 'range' ? +e.target.value : e.target.value; const o = p.querySelector('#o-' + k); if (o) o.textContent = F[k](set[k]); save(); };
    return p;
  }

  // Before a run: ask for the sensor, find how the player naturally holds the phone, let them test it.
  // Resolves true to start, false if they backed out.
  function prepare(root) {
    if (set.steer !== 'tilt') return Promise.resolve(true);
    const permission = ask(); // no await before this line: it needs the tap
    return new Promise(res => {
      const end = v => { cancelAnimationFrame(raf); p.remove(); res(v); }; let raf = 0;
      const p = panel(root, `<div class="top"><h2 id="c-t">Checking tilt…</h2>${btn('back', 'Back', 1)}</div><div class="cal"><div>${WHEEL}</div><div style="display:grid;gap:10px"><p id="c-p">If your phone asks, allow motion access.</p>
        <div class="gauge" id="c-g"><div class="dz"></div><div class="n"></div><div class="d"></div></div><div class="bar"><i id="c-b"></i></div>
        <div class="row"><button data-c="go" disabled>Start</button>${btn('set', 'Set centre here', 1)}${btn('touch', 'Use touch instead', 1)}</div></div></div>`, c => {
        if (c === 'back') end(false); if (c === 'go') { save(); end(true); } if (c === 'touch') { set.steer = 'touch'; save(); end(true); }
        if (c === 'set' && centre()) { auto = true; still = 1; done(); } });
      const $ = s => p.querySelector(s); let still = 0, auto = false, last = performance.now(), began = 0;
      const done = () => { $('#c-t').textContent = 'Centre set'; $('#c-p').textContent = 'Tilt left and right to test it. You can recalibrate any time while driving.'; $('[data-c=go]').disabled = false; };
      permission.then(k => {
        if (!p.isConnected) return;
        if (k !== 'ok') { $('#c-t').textContent = 'Tilt isn’t available'; $('#c-p').textContent = WHY[k]; $('[data-c=go]').hidden = $('[data-c=set]').hidden = true; $('.gauge').hidden = $('.bar').hidden = true; const t = $('[data-c=touch]'); t.className = ''; t.textContent = 'Use touch steering'; return; }
        $('#c-t').textContent = 'Hold it like a wheel'; $('#c-p').textContent = 'Hold your phone sideways, however feels natural, and keep still for a moment.'; tilt.ready = false; began = performance.now();
        const loop = n => { if (!p.isConnected) return end(false); raf = requestAnimationFrame(loop); const dt = Math.min(.1, (n - last) / 1000); last = n;
          if (!auto) { const r = recent(500); still = r && n - began > 500 && r.n > 3 && r.spread < 2.5 ? Math.min(1, still + dt / .9) : 0; if (r) tilt.neutral = r.mean; if (still >= 1) { auto = true; centre(); done(); } }
          const a = clamp(raw() - tilt.neutral, -90, 90), out = tiltSteer(), pc = v => 50 + clamp(v / 60, -1, 1) * 46;
          $('.w').setAttribute('transform', `rotate(${a} 100 100)`); $('.d').style.left = pc(a) + '%'; $('.dz').style.left = pc(-set.dead) + '%'; $('.dz').style.right = 100 - pc(set.dead) + '%'; $('.gauge').classList.toggle('ok', auto);
          $('#c-b').style.width = (auto ? Math.abs(out) : still) * 100 + '%'; }; raf = requestAnimationFrame(loop);
      });
    });
  }
  function toast(root, t, hot) { let b = root.querySelector('.toast'); if (!b) { b = document.createElement('div'); b.className = 'toast'; root.append(b); } const s = document.createElement('span'); s.textContent = t; if (hot) s.className = 'hot'; b.append(s); while (b.children.length > 3) b.firstChild.remove(); setTimeout(() => s.remove(), 1700); }

  /* ---------- phone as the wheel for the big screen ---------- */
  // cmd(text) sends a command, input([steer, gas, brake]) sends the controls.
  function pad(cmd, input, secret) {
    const root = document.createElement('div'); root.className = 'dr wide pad'; document.body.append(root);
    root.innerHTML = `<div class="stat"></div><div class="face"><div>${WHEEL}<p><span>0</span><small>km/h</small></p></div></div>`;
    { let n = 0, t = 0; const f = root.querySelector('.face>div'); f.style.pointerEvents = 'auto'; f.onclick = () => { const w = performance.now(); n = w - t < 700 ? n + 1 : 1; t = w; if (n === 5) { n = 0; secret?.(); } }; }
    let ph = '', rd = {}, raf = 0, sent = '', busy = false, dead = false, boss = true;
    const q = s => root.querySelector(s), onCmd = async c => {
      if (busy) return;
      if (c === 'centre') { if (centre()) toast(root, 'Centre set', 1); return; }
      if (c === 'ready') { landscape(); busy = true; await prepare(root); busy = false; if (dead) return; ctl.mode(); ph = ''; update(rd); return; }
      if (c === 'settings') { if (boss && (ph === 'run' || ph === 'count')) cmd('pause'); busy = true; settings(root, 'phone', () => { busy = false; ctl.mode(); ph = ''; update(rd); }); return; }
      if (c.startsWith('courses')) return void panel(root, html.courses({ race: c === 'courses:race' }), onCmd);
      if (c === 'modes' && ph === 'menu') return void panel(root, html.menu(menuOpt()), onCmd);
      if (c.startsWith('start:')) { landscape(); busy = true; const ok = await prepare(root); busy = false; if (dead) return; ctl.mode(); if (ok) { cmd(c); panel(root, `<p>Get ready…</p>`, () => {}, 1); setTimeout(() => { if (!dead && ph === 'menu' && !busy) { ph = ''; update(rd); } }, 4000); } else { ph = ''; update(rd); } return; }
      cmd(c); };
    const ctl = controls(root, onCmd); ctl.mode(); const re = () => fit(root); re(); addEventListener('resize', re);
    const loop = () => { raf = requestAnimationFrame(loop); const i = ctl.get(), on = ph === 'run' || ph === 'count', a = on && !busy ? [Math.round(i.x * 100) / 100, i.g, i.b] : [0, 0, 0], j = a.join(); q('.face .w').setAttribute('transform', `rotate(${i.x * 100} 100 100)`); if (j !== sent) { sent = j; input(a); } }; loop();
    let seen = ''; const menuOpt = () => ({ next: rd.next, split: rd.split === 0 || rd.split === 1 ? rd.split : undefined, note: rd.n > 1 ? (rd.n | 0) + ' players race together in split screen.' : '' });
    function update(d) {
      rd = d; q('.face span').textContent = d.sp | 0; q('.face small').textContent = d.un === 'mph' ? 'mph' : 'km/h'; q('.stat').textContent = String(d.tx || '').slice(0, 60);
      const lead = d.boss !== 0, run = d.ph === 'run' || d.ph === 'count'; if (busy && !boss && run) { if (tilt.up && set.steer === 'tilt' && !tilt.ready) centre(); panel(root, ''); busy = false; ctl.mode(); ph = ''; }
      const key = lead ? d.n + '/' + d.split : ''; if (busy || d.ph === ph && lead === boss && (ph !== 'menu' || key === seen)) return; ph = d.ph; boss = lead; seen = key; root.classList.toggle('nopedals', !run); ctl.tools(run ? boss ? ['view', 'pause', 'restart', 'settings', 'exit'] : ['view'] : []); if (!run) ctl.rest();
      if (!boss && !run) { const p = panel(root, `<h2></h2><p class="m"></p><p class="b"></p><div class="row">${ph === 'menu' && !self.NO_TILT && set.steer === 'tilt' ? btn('ready', tilt.ready ? 'Set up tilt again' : 'Set up tilt steering') : ''}${btn('settings', 'Steering settings', 1)}</div>`, onCmd, 1), who = String(d.bn || 'Player 1').slice(0, 10);
        p.querySelector('h2').textContent = ph === 'menu' ? 'You\u2019re in the race' : ph === 'pause' ? 'Paused' : ph === 'over' ? String(d.rt || 'Race over').slice(0, 40) : 'Building the road…'; p.querySelector('.m').textContent = ph === 'over' ? String(d.rs || '').slice(0, 90) : ph === 'menu' ? 'Find your name on the big screen to see your part of it.' : ''; p.querySelector('.b').textContent = ph === 'load' ? '' : who + (ph === 'menu' ? ' is picking the road.' : ' chooses what\u2019s next.'); return; }
      if (ph === 'load') panel(root, '<h2>Building the road…</h2>', () => {}, 1); else if (ph === 'menu') panel(root, html.menu(menuOpt()), onCmd); else if (ph === 'pause') panel(root, html.pause(), onCmd, 1);
      else if (ph === 'over') { const p = panel(root, `<h2></h2><p></p><div class="row">${btn('restart', 'Drive again')}${btn('modes', 'Change mode', 1)}${d.next ? btn('next', d.n > 1 ? 'Swap players' : 'Next driver', 1) : ''}${btn('exit', 'Exit', 1)}</div>`, onCmd, 1); p.querySelector('h2').textContent = String(d.rt || '').slice(0, 40); p.querySelector('p').textContent = String(d.rs || '').slice(0, 90); }
      else panel(root, '');
    }
    return { update, close() { dead = true; cancelAnimationFrame(raf); removeEventListener('resize', re); input([0, 0, 0]); root.remove(); } };
  }
  return { set, save, store, MODES, COURSES, html, panel, btn, settings, prepare, controls, toast, fit, centre, landscape, pad, tilt, raw, clamp };
})();
