// Open road, part 2: the first-person driving game itself (needs three.min.js and drive.js).
(globalThis.MV ||= {}).road = 7;
// Nothing here runs before the first drive, so the three files may arrive in any order.
const Road = (make => { let made; return { open: o => (made ||= make()).open(o) }; })(() => {
  const { set, store, clamp, MODES, COURSES } = Drive;
  const T = THREE, lerp = (a, b, t) => a + (b - a) * t, rnd = (a, b) => a + Math.random() * (b - a), smooth = (a, b, v) => { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
  const rng = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const hash = (x, y) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
  const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return lerp(lerp(hash(i, j), hash(i + 1, j), a), lerp(hash(i, j + 1), hash(i + 1, j + 1), a), b); };
  const fbm = (x, y, n) => { let s = 0, a = .5; for (let i = 0; i < n; i++) { s += a * noise(x, y); x = x * 2.03 + 11; y = y * 2.03 + 7; a *= .5; } return s; };
  const cv = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; };

  /* ---------- constants (metres, seconds) ---------- */
  const STEP = 4, CH = 30, CHL = STEP * CH, HALF = 9.4, RAIL = 8.35, LANES = [-5.55, -1.85, 1.85, 5.55], OPP = -HALF - 1.1 - HALF, AHEAD = 7, BEHIND = 2;
  const THEMES = {
    day: { top: [58, 118, 190], hor: [196, 216, 230], sun: [255, 246, 224], dir: [.45, .62, -.55], fog: 0xc4d8e6, light: 0xfff3dc, li: 3.1, sky: 0xbfd8f2, gnd: 0x6f7a55, hi: 1.25, env: .8, cloud: [255, 255, 255], hill: [120, 146, 160] },
    sunset: { top: [62, 84, 140], hor: [250, 186, 128], sun: [255, 214, 150], dir: [.42, .15, -.88], fog: 0xe9b48c, light: 0xffc38a, li: 3.4, sky: 0xc9b2c4, gnd: 0x7a5f48, hi: 1.05, env: .75, cloud: [255, 190, 150], hill: [134, 102, 116] },
    night: { top: [8, 13, 28], hor: [34, 46, 72], sun: [210, 222, 255], dir: [-.35, .42, -.8], fog: 0x1a2438, light: 0x9fb4e8, li: 1, sky: 0x4a5f92, gnd: 0x1c2230, hi: 1.5, env: .5, cloud: [40, 52, 82], hill: [16, 22, 36] } };

  /* ---------- textures drawn in code ---------- */
  function skyTex(k) {
    const t = THEMES[k], W = 1024, H = 512, l = Math.hypot(...t.dir), d = t.dir.map(v => v / l);
    const c = cv(W, H, g => { const im = g.createImageData(W, H), p = im.data;
      for (let y = 0; y < H; y++) { const el = (.5 - y / H) * Math.PI, sy = Math.sin(el), cy = Math.cos(el);
        for (let x = 0; x < W; x++) { const az = (x / W - .5) * 2 * Math.PI, dx = Math.cos(az) * cy, dz = Math.sin(az) * cy, i = (y * W + x) * 4;
          const f = Math.pow(clamp(1 - Math.max(0, sy), 0, 1), 4.5), sd = Math.max(0, dx * d[0] + sy * d[1] + dz * d[2]); let r = lerp(t.top[0], t.hor[0], f), gg = lerp(t.top[1], t.hor[1], f), b = lerp(t.top[2], t.hor[2], f);
          const gl = Math.pow(sd, 8) * (k === 'night' ? .12 : .35) + Math.pow(sd, 90) * .5; r += (t.sun[0] - r) * gl; gg += (t.sun[1] - gg) * gl; b += (t.sun[2] - b) * gl;
          if (sy > .015) { const q = 1 / (sy + .13), n = fbm(dx * q * 1.5 + 20, dz * q * 1.5 + 40, 5), a = smooth(.47, .72, n) * smooth(.015, .16, sy) * .9, sh = 1 - smooth(.5, .85, n) * .32; r += (t.cloud[0] * sh - r) * a; gg += (t.cloud[1] * sh - gg) * a; b += (t.cloud[2] * sh - b) * a; }
          if (k === 'night' && sy > .1 && hash(x, y) > .9988) r = gg = b = 84 + hash(y, x) * 60;
          const disc = smooth(k === 'day' ? .9996 : .9988, k === 'day' ? .9999 : .9994, sd); r += (255 - r) * disc; gg += (250 - gg) * disc; b += (235 - b) * disc;
          const w = Math.min(x, W - x) / 60, wrap = v => lerp((fbm(v, 3, 5) + fbm(v + W * .02, 3, 5)) / 2, fbm(v, 3, 5), clamp(w, 0, 1));
          for (const [hh, sc, mix] of [[.13, .02, .42], [.065, .035, .16]]) { const top = hh * (wrap(x * sc + hh * 900) * 1.7 - .25); if (sy < top) { const m = mix * smooth(-.01, top + .02, sy) + .1; r = lerp(t.hor[0], t.hill[0], m * 1.9); gg = lerp(t.hor[1], t.hill[1], m * 1.9); b = lerp(t.hor[2], t.hill[2], m * 1.9); } }
          p[i] = r; p[i + 1] = gg; p[i + 2] = b; p[i + 3] = 255; } }
      g.putImageData(im, 0, 0); });
    const x = new T.CanvasTexture(c); x.colorSpace = T.SRGBColorSpace; x.mapping = T.EquirectangularReflectionMapping; return x;
  }
  const tex = (c, rep, an) => { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; if (rep) t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = an || 1; return t; };
  const asphalt = () => cv(1024, 1024, (g, W, H) => { const im = g.createImageData(W, H), p = im.data;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const m = (x / W - .5) * 18.8, i = (y * W + x) * 4, lane = ((m + 7.4) % 3.7 + 3.7) % 3.7, tr = Math.exp(-((Math.abs(lane - 1.85) - .85) ** 2) / .08) * 7; const big = (noise(x / 128, y / 128 % 8) - .5) * 9, v = 74 + big + (Math.random() - .5) * 30 - tr; p[i] = v; p[i + 1] = v + 1; p[i + 2] = v + 4; p[i + 3] = 255; }
    g.putImageData(im, 0, 0); const px = m => (m / 18.8 + .5) * W; g.strokeStyle = '#2b2c30'; g.lineWidth = 2; for (let i = 0; i < 5; i++) { g.beginPath(); let x = rnd(0, W), y = rnd(0, H); g.moveTo(x, y); for (let j = 0; j < 9; j++) g.lineTo(x += rnd(-16, 16), y += rnd(4, 26)); g.stroke(); }
    g.globalAlpha = .9; g.fillStyle = '#e9e9e4'; for (const m of [-7.4, 7.4]) g.fillRect(px(m) - 5, 0, 10, H); for (const m of [-3.7, 0, 3.7]) g.fillRect(px(m) - 4, 0, 8, H * .3); g.globalAlpha = 1;
    g.globalCompositeOperation = 'multiply'; for (let i = 0; i < 1500; i++) { g.fillStyle = `rgba(60,60,64,${Math.random() * .5})`; g.fillRect(rnd(0, W), rnd(0, H), 2, 2); } });
  const grass = () => cv(512, 512, (g, W, H) => { const im = g.createImageData(W, H), p = im.data; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const n = noise(x / 32 % 16, y / 32 % 16), v = .72 + n * .3 + (Math.random() - .5) * .34, i = (y * W + x) * 4; p[i] = 205 * v; p[i + 1] = 214 * v; p[i + 2] = 150 * v; p[i + 3] = 255; } g.putImageData(im, 0, 0); });
  function treeCv(kind) {
    return cv(512, 512, g => { const dab = (x, y, r, l, a) => { g.fillStyle = kind === 0 ? `rgb(${22 + l * 46},${46 + l * 62},${30 + l * 28})` : kind === 1 ? `rgb(${44 + l * 78},${66 + l * 82},${24 + l * 30})` : `rgb(${70 + l * 84},${74 + l * 66},${22 + l * 30})`; g.beginPath(); g.ellipse(x, y, r, r * .55, a, 0, 7); g.fill(); };
      g.fillStyle = '#4a3826'; g.fillRect(246, kind === 0 ? 420 : 330, 20, 512); g.fillStyle = '#2f2418'; g.fillRect(246, kind === 0 ? 420 : 330, 8, 512);
      if (kind === 0) { for (let t = 0; t < 15; t++) { const y0 = 24 + t * 29, w = 16 + t * 13.5; for (let i = 0; i < 95 + t * 16; i++) { const u = rnd(-1, 1), y = y0 + Math.abs(u) * (22 + t * 2) + rnd(-8, 16); dab(256 + u * w * rnd(.8, 1.06), y, rnd(5, 11), clamp(.35 + u * .3 - (y - y0) / 90 + rnd(0, .35), 0, 1), u * .8); } } }
      else { const B = kind === 1 ? [[256, 150, 128], [160, 235, 104], [350, 230, 108], [256, 285, 128], [210, 120, 86], [310, 130, 90]] : [[256, 130, 80], [240, 220, 96], [274, 300, 92], [256, 70, 52]];
        g.strokeStyle = '#4a3826'; g.lineWidth = 9; for (const [x, y] of B) { g.beginPath(); g.moveTo(256, 420); g.quadraticCurveTo(256, 330, x, y); g.stroke(); }
        for (let i = 0; i < 5200; i++) { const [x, y, r] = B[Math.random() * B.length | 0], a = rnd(0, 7), q = Math.sqrt(Math.random()) * r, dx = Math.cos(a) * q, dy = Math.sin(a) * q; dab(x + dx, y + dy, rnd(4, 9), clamp(.42 + dx / r * .3 - dy / r * .42 + rnd(-.2, .22) - (i < 1800 ? .3 : 0), 0, 1), rnd(0, 3)); } } });
  }
  const facade = (s, night) => cv(256, 256, g => { const r = rng(s); g.fillStyle = ['#8d8a84', '#a3917c', '#6d7884'][s % 3]; g.fillRect(0, 0, 256, 256); for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { const on = r() < (night ? .4 : .06); g.fillStyle = on ? '#ffdf9c' : night ? '#141a26' : `rgb(${50 + r() * 40},${70 + r() * 40},${90 + r() * 45})`; g.fillRect(x * 64 + 12, y * 64 + 12, 40, 38); g.fillStyle = '#0003'; g.fillRect(x * 64 + 12, y * 64 + 50, 40, 5); } });
  const signCv = (a, b, col) => cv(1024, 256, g => { g.fillStyle = '#fff'; g.beginPath(); g.roundRect(0, 0, 1024, 256, 26); g.fill(); g.fillStyle = col; g.beginPath(); g.roundRect(9, 9, 1006, 238, 20); g.fill(); g.fillStyle = '#fff'; g.textBaseline = 'middle'; g.font = '700 104px Figtree,Arial,sans-serif'; if (b) { g.textAlign = 'left'; g.fillText(a, 56, 132); g.textAlign = 'right'; g.fillText(b, 968, 132); } else { g.textAlign = 'center'; g.fillText(a, 512, 134); } });

  /* ---------- geometry helpers ---------- */
  // Joins geometries into one, painting each part with its own vertex colour.
  function join(parts) {
    let n = 0; const I = [], L = parts.map(([g, c]) => { const k = g.index ? g.index.count : g.attributes.position.count; for (let i = 0; i < k; i++) I.push(n + (g.index ? g.index.getX(i) : i)); n += g.attributes.position.count; return [g, new T.Color(c)]; });
    const P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = new Float32Array(n * 3); let o = 0;
    for (const [g, c] of L) { P.set(g.attributes.position.array, o * 3); N.set(g.attributes.normal.array, o * 3); for (let i = 0; i < g.attributes.position.count; i++) { C[(o + i) * 3] = c.r; C[(o + i) * 3 + 1] = c.g; C[(o + i) * 3 + 2] = c.b; } o += g.attributes.position.count; }
    const r = new T.BufferGeometry(); r.setAttribute('position', new T.BufferAttribute(P, 3)); r.setAttribute('normal', new T.BufferAttribute(N, 3)); r.setAttribute('color', new T.BufferAttribute(C, 3)); r.setIndex(I); return r;
  }
  const box = (w, h, d, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const g = new T.BoxGeometry(w, h, d); g.rotateX(rx); g.rotateY(ry); g.rotateZ(rz); g.translate(x, y, z); return g; };
  const cyl = (r, l, x, y, z, seg = 14) => { const g = new T.CylinderGeometry(r, r, l, seg); g.rotateZ(Math.PI / 2); g.translate(x, y, z); return g; };
  // Side profile in (z, y), pushed out to a car's width; the cabin leans in above the belt line.
  function hull(f, w, belt = 9, lean = .3, bevel = .07) {
    const s = new T.Shape(); f(s); const g = new T.ExtrudeGeometry(s, { depth: w - bevel * 2, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, curveSegments: 7 });
    g.translate(0, 0, -(w - bevel * 2) / 2); g.rotateY(-Math.PI / 2); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y > belt) p.setX(i, p.getX(i) * (1 - (y - belt) * lean)); } g.computeVertexNormals(); return g;
  }
  function vehicles() {
    const arch = (s, z, r) => { s.lineTo(z - r, .3); s.absarc(z, .33, r, Math.PI, 0, true); s.lineTo(z + r, .3); };
    const wheels = (w, zs, r) => zs.flatMap(z => [-1, 1].flatMap(k => [[cyl(r, .24, k * (w / 2 - .14), r, z, 18), 0x15161a], [cyl(r * .62, .25, k * (w / 2 - .13), r, z, 10), 0x9a9ea6]]));
    const lights = (w, y, zf, zr, h = .13, lw = .42) => join([-1, 1].flatMap(k => [[box(lw, h, .06, k * (w / 2 - lw / 2 - .1), y + .08, zr), 0xd01412], [box(lw * .9, h, .06, k * (w / 2 - lw / 2 - .12), y - .1, zf), 0xfff2d6]]));
    const plate = (z, y) => [box(.52, .13, .03, 0, y, z), 0xe8e6d8];
    const car = { len: 4.6, w: 1.84, body: hull(s => { s.moveTo(-2.2, .3); arch(s, -1.38, .4); arch(s, 1.38, .4); s.lineTo(2.2, .32); s.quadraticCurveTo(2.3, .6, 2.2, .96); s.quadraticCurveTo(1.9, 1.06, 1.5, 1.03); s.lineTo(-.9, .95); s.quadraticCurveTo(-1.9, .88, -2.15, .7); s.quadraticCurveTo(-2.3, .5, -2.2, .3); }, 1.84),
      trim: join([[hull(s => { s.moveTo(1.72, 1); s.quadraticCurveTo(1.2, 1.38, .8, 1.4); s.lineTo(-.05, 1.4); s.quadraticCurveTo(-.55, 1.3, -1, .94); }, 1.7, .95, .42), 0x11161c], ...wheels(1.84, [-1.38, 1.38], .33), [box(1.6, .2, .1, 0, .38, 2.29), 0x1a1b1f], [box(1.3, .16, .1, 0, .44, -2.3), 0x101114], plate(2.35, .6)]), roof: box(1.22, .05, .95, 0, 1.45, .4), lights: lights(1.84, .74, -2.33, 2.33) };
    const suv = { len: 4.7, w: 1.94, body: hull(s => { s.moveTo(-2.25, .38); arch(s, -1.42, .45); arch(s, 1.42, .45); s.lineTo(2.3, .4); s.lineTo(2.32, 1.12); s.lineTo(-1, 1.12); s.quadraticCurveTo(-2.1, 1.06, -2.25, .86); }, 1.94),
      trim: join([[hull(s => { s.moveTo(2.25, 1.1); s.lineTo(2.02, 1.66); s.lineTo(-.1, 1.68); s.quadraticCurveTo(-.7, 1.5, -1.1, 1.1); }, 1.82, 1.1, .24), 0x11161c], ...wheels(1.94, [-1.42, 1.42], .38), [box(1.75, .24, .1, 0, .48, 2.37), 0x1a1b1f], [box(1.5, .25, .1, 0, .7, -2.28), 0x101114], plate(2.41, .8)]), roof: box(1.42, .06, 1.8, 0, 1.73, .95), lights: lights(1.94, .92, -2.33, 2.4, .3, .2) };
    const van = { len: 5.6, w: 2.05, body: hull(s => { s.moveTo(-2.7, .4); arch(s, -1.8, .42); arch(s, 1.75, .42); s.lineTo(2.75, .4); s.lineTo(2.72, 2.35); s.lineTo(-1.25, 2.35); s.quadraticCurveTo(-1.7, 2.1, -2.1, 1.3); s.lineTo(-2.75, 1.05); }, 2.05, 1.2, .06),
      trim: join([[hull(s => { s.moveTo(-1.35, 2.1); s.lineTo(-2.12, 1.32); s.lineTo(-.7, 1.32); s.lineTo(-.7, 2.1); }, 2.08, 1.2, .06), 0x11161c], [box(1.5, .62, .04, 0, 1.75, 2.8), 0x151b22], [box(.03, 1.9, .05, 0, 1.4, 2.82), 0x222222], ...wheels(2.05, [-1.8, 1.75], .36), [box(1.9, .22, .12, 0, .45, 2.76), 0x1a1b1f], plate(2.86, .78)]), roof: box(1.7, .04, 3.4, 0, 2.43, .7), lights: lights(2.05, .98, -2.83, 2.82, .42, .16) };
    const truck = { len: 11, w: 2.5, body: join([[box(2.45, 2.3, 1.9, 0, 1.85, -4.4), 0xffffff], [box(2.3, .5, 1.5, 0, 3.2, -4.1, -.2), 0xffffff]]),
      trim: join([[box(2.5, 2.75, 8.6, 0, 2.5, 1.15), 0xdcdcd6], [box(.04, 2.5, .04, 0, 2.5, 5.48), 0x777777], [box(2.2, .06, .05, 0, 1.3, 5.48), 0x999999], [box(2.1, .85, .06, 0, 2.3, -5.36), 0x11161c], [box(2.3, .3, 8, 0, .95, 1.2), 0x222327], [box(2.4, .14, .12, 0, .62, 5.45), 0xb03028], ...wheels(2.5, [-4.3, -2.3, 2.9, 4.2], .5), plate(5.52, .8)]), roof: box(.1, .1, .1, 0, 2, -4), lights: lights(2.5, .92, -5.4, 5.5, .16, .4) };
    for (const v of [car, suv, van, truck]) { if (!v.body.attributes.color) { const u = join([[v.body, 0xffffff], [v.roof, 0xffffff]]); v.body = u; } }
    return [car, suv, van, truck];
  }

  /* ---------- the road: heading, height and curves for any distance ---------- */
  class Track {
    constructor(seed, tight) { const r = rng(seed); this.p = Array.from({ length: 9 }, () => r() * 6.283); this.tight = tight; this.seed = seed; this.X = [0]; this.Y = [0]; this.Z = [0]; this.H = [0]; this.K = [0]; this.y0 = this.hy(0); }
    k(s) { const p = this.p; return this.tight * smooth(180, 420, s) * (.62 * Math.sin(s / 143 + p[0]) + .34 * Math.sin(s / 67 + p[1]) + .4 * Math.sin(s / 331 + p[2])); }
    hy(s) { const p = this.p; return 7 * Math.sin(s / 260 + p[3]) + 3 * Math.sin(s / 117 + p[4]); }
    grow(n) { for (let i = this.X.length; i <= n; i++) { const s = i * STEP, k = this.k(s - STEP / 2), h = this.H[i - 1], m = h + k * STEP / 2; this.X[i] = this.X[i - 1] + Math.sin(m) * STEP; this.Z[i] = this.Z[i - 1] - Math.cos(m) * STEP; this.H[i] = h + k * STEP; this.K[i] = this.k(s); this.Y[i] = this.hy(s) - this.y0; } }
    at(s, x = 0, o = {}) { s = Math.max(0, s); const f = s / STEP, i = Math.floor(f), t = f - i; this.grow(i + 2); const h = lerp(this.H[i], this.H[i + 1], t); o.h = h; o.k = lerp(this.K[i], this.K[i + 1], t); o.x = lerp(this.X[i], this.X[i + 1], t) + Math.cos(h) * x; o.z = lerp(this.Z[i], this.Z[i + 1], t) + Math.sin(h) * x; o.y = lerp(this.Y[i], this.Y[i + 1], t); o.sl = (this.Y[i + 1] - this.Y[i]) / STEP; return o; }
    biome(s) { return ['forest', 'fields', 'city', 'forest', 'hills'][Math.floor(hash(Math.floor(Math.max(0, s) / 1080), this.seed) * 5)]; }
  }

  /* ---------- sound, all synthesised ---------- */
  class Sound {
    constructor(ac) { this.ac = ac; const n = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; this.buf = n;
      this.out = ac.createGain(); this.out.gain.value = 0; const c = ac.createDynamicsCompressor(); this.out.connect(c).connect(ac.destination); this.end = [];
      const lp = this.lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 1.2; const sh = ac.createWaveShaper(), cu = new Float32Array(257); for (let i = 0; i < 257; i++) cu[i] = Math.tanh((i / 128 - 1) * 2.4); sh.curve = cu; this.eg = ac.createGain(); this.eg.gain.value = 0; lp.connect(sh).connect(this.eg).connect(this.out);
      this.o = [['sawtooth', 1, .3], ['square', .5, .26], ['sawtooth', 1.503, .13], ['triangle', .25, .3]].map(([t, m, g]) => { const o = ac.createOscillator(), a = ac.createGain(); o.type = t; o.frequency.value = 30 * m; a.gain.value = g; o.connect(a).connect(lp); o.start(); this.end.push(o); return [o, m]; });
      this.wind = this.noise('bandpass', 520, .6); this.sq = this.noise('bandpass', 1150, 9); this.sq2 = this.noise('bandpass', 1720, 12); this.rum = this.noise('lowpass', 110, 1); this.scr = this.noise('highpass', 2600, .8); }
    noise(type, f, q) { const s = this.ac.createBufferSource(), b = this.ac.createBiquadFilter(), g = this.ac.createGain(); s.buffer = this.buf; s.loop = true; b.type = type; b.frequency.value = f; b.Q.value = q; g.gain.value = 0; s.connect(b).connect(g).connect(this.out); s.start(0, Math.random()); this.end.push(s); return { g, b }; }
    to(p, v, t = .06) { p.setTargetAtTime(v, this.ac.currentTime, t); }
    drive(rpm, load, v, sq, rumble, scrape) { const f = rpm / 30; for (const [o, m] of this.o) this.to(o.frequency, f * m, .03); this.to(this.lp.frequency, 220 + rpm * .22 + load * 900); this.to(this.eg.gain, .1 + load * .12); this.to(this.wind.g.gain, Math.min(.5, v * v / 9000)); this.to(this.wind.b.frequency, 300 + v * 11); this.to(this.sq.g.gain, sq * .5, .04); this.to(this.sq2.g.gain, sq * .3, .04); this.to(this.sq.b.frequency, 1000 + v * 6); this.to(this.rum.g.gain, rumble * .9, .03); this.to(this.scr.g.gain, scrape * .35, .03); }
    level(v) { this.to(this.out.gain, v, .05); }
    hit(p) { const t = this.ac.currentTime; const go = (type, f, q, g, d) => { const s = this.ac.createBufferSource(), b = this.ac.createBiquadFilter(), a = this.ac.createGain(); s.buffer = this.buf; b.type = type; b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(f * .3, t + d); b.Q.value = q; a.gain.setValueAtTime(g * p, t); a.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(b).connect(a).connect(this.out); s.start(t, Math.random()); s.stop(t + d); }; go('lowpass', 420, 1, 2.6, .45); go('bandpass', 2300, 2, .9, .22); go('highpass', 3800, 1, .5, .6);
      const o = this.ac.createOscillator(), a = this.ac.createGain(); o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(30, t + .3); a.gain.setValueAtTime(.9 * p, t); a.gain.exponentialRampToValueAtTime(.0001, t + .35); o.connect(a).connect(this.out); o.start(t); o.stop(t + .36); }
    pass(pan, p) { const t = this.ac.currentTime, s = this.ac.createBufferSource(), b = this.ac.createBiquadFilter(), a = this.ac.createGain(); s.buffer = this.buf; b.type = 'bandpass'; b.Q.value = 1; b.frequency.setValueAtTime(900, t); b.frequency.exponentialRampToValueAtTime(240, t + .5); a.gain.setValueAtTime(.0001, t); a.gain.exponentialRampToValueAtTime(.55 * p, t + .12); a.gain.exponentialRampToValueAtTime(.0001, t + .5); let n = s.connect(b).connect(a); if (this.ac.createStereoPanner) { const q = this.ac.createStereoPanner(); q.pan.value = pan; n = n.connect(q); } n.connect(this.out); s.start(t, Math.random()); s.stop(t + .5); }
    beep(f, d = .14) { const t = this.ac.currentTime, o = this.ac.createOscillator(), a = this.ac.createGain(); o.type = 'square'; o.frequency.value = f; a.gain.setValueAtTime(.16, t); a.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(a).connect(this.out); o.start(t); o.stop(t + d); }
    stop() { for (const o of this.end) try { o.stop(); } catch {} this.out.disconnect(); }
  }

  /* ---------- everything drawn outside the car ---------- */
  class World {
    constructor(R, phone) {
      this.R = R; this.phone = phone; this.scene = new T.Scene(); this.scene.fog = new T.Fog(0xffffff, 90, CHL * AHEAD - 40); this.cam = new T.PerspectiveCamera(58, 1, .3, 1400); this.cam.rotation.order = 'YXZ';
      this.hemi = new T.HemisphereLight(); this.sun = new T.DirectionalLight(); this.scene.add(this.hemi, this.sun, this.sun.target);
      this.beam = new T.SpotLight(0xfff0d0, 0, 220, .62, .8, 1.1); this.scene.add(this.beam, this.beam.target);
      const an = Math.min(8, R.capabilities.getMaxAnisotropy()); this.sky = {}; this.pm = new T.PMREMGenerator(R);
      const std = o => new T.MeshStandardMaterial({ roughness: .95, metalness: 0, ...o });
      this.m = { road: std({ map: tex(asphalt(), 1, an), envMapIntensity: .35 }), ground: std({ map: tex(grass(), 1, 4), vertexColors: true, envMapIntensity: .25, roughness: 1 }), rail: std({ color: 0xb4b9bd, metalness: .75, roughness: .42, side: T.DoubleSide }), wall: std({ color: 0xa9a69f, side: T.DoubleSide }), vc: std({ vertexColors: true, roughness: .7 }), lamp: new T.MeshBasicMaterial({ color: 0xffffff }), sign: std({ color: 0x8b9095, metalness: .6, roughness: .5 }) };
      const quad = new T.BufferGeometry(), P = [], N = [], U = [], ix = []; for (const a of [0, Math.PI / 2, Math.PI, Math.PI * 1.5]) { const b = P.length / 3, c = Math.cos(a) * .5, s = Math.sin(a) * .5; P.push(-c, 0, -s, c, 0, s, c, 1, s, -c, 1, -s); for (let i = 0; i < 4; i++) N.push(Math.sin(a) * -.25, .95, Math.cos(a) * .25); U.push(0, 0, 1, 0, 1, 1, 0, 1); ix.push(b, b + 1, b + 2, b, b + 2, b + 3); } quad.setAttribute('position', new T.Float32BufferAttribute(P, 3)); quad.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); quad.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); quad.setIndex(ix); this.quad = quad;
      this.trees = [0, 1, 2].map(k => new T.MeshLambertMaterial({ map: tex(treeCv(k), 0, 4), alphaTest: .42 }));
      const bl = (w, h, d) => { const g = new T.BoxGeometry(w, h, d), u = g.attributes.uv, D = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]]; for (let i = 0; i < u.count; i++) { const [a, b] = D[i / 4 | 0]; u.setXY(i, u.getX(i) * Math.round(a / 14), u.getY(i) * Math.round(b / 14)); } g.translate(0, h / 2 - 1, 0); return g; }; this.blocks = [bl(16, 28, 16), bl(22, 14, 18), bl(15, 46, 15)];
      const lampL = join([[(() => { const g = new T.CylinderGeometry(.07, .13, 9, 8); g.translate(0, 4.5, 0); return g; })(), 0x70757a], [box(4.6, .09, .12, 0, 9, 0), 0x70757a], [box(1, .12, .34, 2.4, 8.97, 0), 0x50555a], [box(1, .12, .34, -2.4, 8.97, 0), 0x50555a]]); this.lampG = lampL; const h = new T.PlaneGeometry(.9, .28); h.rotateX(Math.PI / 2); const h2 = h.clone(); h.translate(2.4, 8.9, 0); h2.translate(-2.4, 8.9, 0); this.headG = join([[h, 0xffffff], [h2, 0xffffff]]);
      this.postG = box(.12, .9, .12, 0, .4, 0); this.bush = this.trees[1];
      this.chev = [1, -1].map(k => std({ map: tex(cv(128, 128, g => { g.fillStyle = '#1d1a16'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#ffc917'; g.translate(64, 64); g.scale(k, 1); g.beginPath(); g.moveTo(-34, -50); g.lineTo(4, -50); g.lineTo(38, 0); g.lineTo(4, 50); g.lineTo(-34, 50); g.lineTo(0, 0); g.fill(); })), roughness: .6, side: T.DoubleSide })); this.chevG = new T.PlaneGeometry(.95, .95); this.chevG.translate(0, 1.5, 0);
      this.signs = [['Harbour', '4 km'], ['Pine pass', '12 km'], ['Old town', '7 km'], ['Coast road', '21 km']].map(([a, b], i) => std({ map: tex(signCv(a, b, i % 2 ? '#1d5fa8' : '#0f6b45'), 0, an), roughness: .6 })); this.mark = {};
      this.box = new T.BoxGeometry(1, 1, 1);
      // moving things
      this.kinds = vehicles(); this.paint = new T.MeshStandardMaterial({ vertexColors: true, metalness: .35, roughness: .28, envMapIntensity: 1.3 }); this.trim = new T.MeshStandardMaterial({ vertexColors: true, metalness: .2, roughness: .3, envMapIntensity: 1.1 }); this.glow = new T.MeshBasicMaterial({ vertexColors: true });
      const inst = (g, m, n) => { const q = new T.InstancedMesh(g, m, n); q.frustumCulled = false; q.count = 0; this.scene.add(q); return q; }; this.inst = inst;
      this.cars = this.kinds.map(k => ({ body: inst(k.body, this.paint, 22), trim: inst(k.trim, this.trim, 22), lights: inst(k.lights, this.glow, 22) })); for (const c of this.cars) { c.body.castShadow = c.trim.castShadow = true; c.body.setColorAt(0, new T.Color()); c.lights.setColorAt(0, new T.Color()); }
      // one model per player, up to four
      this.pcs = [0, 1, 2, 3].map(() => { const me = new T.Group(), K = this.kinds[0], o = { g: me }; me.rotation.order = 'YXZ'; o.paint = new T.MeshPhysicalMaterial({ color: 0xd22a1c, metalness: .25, roughness: .3, clearcoat: .8, clearcoatRoughness: .12 });
        o.body = new T.Group(); me.add(o.body); o.lights = new T.Mesh(K.lights, new T.MeshBasicMaterial({ vertexColors: true })); o.body.add(new T.Mesh(K.body, o.paint), new T.Mesh(K.trim, this.trim), o.lights);
        for (const [g, m] of [[box(1.66, .045, .3, 0, 1.24, 2.05, .12), o.paint], [box(.05, .2, .16, -.62, 1.13, 2.02), this.trim], [box(.05, .2, .16, .62, 1.13, 2.02), this.trim], [box(.34, .012, 1.9, 0, .99, -1.35, .06), this.m.lamp]]) { if (m === this.trim) g.setAttribute('color', new T.BufferAttribute(new Float32Array(g.attributes.position.count * 3).fill(.02), 3)); o.body.add(new T.Mesh(g, m)); }
        o.body.children.forEach(q => q.castShadow = true); o.body.children[6].visible = false; me.visible = false; this.scene.add(me); return o; });
      const bg = new T.PlaneGeometry(1, 1); bg.rotateX(-Math.PI / 2); this.blob = inst(bg, new T.MeshBasicMaterial({ map: tex(cv(64, 64, g => { const r = g.createRadialGradient(32, 32, 6, 32, 32, 32); r.addColorStop(0, '#000000d0'); r.addColorStop(.6, '#00000090'); r.addColorStop(1, '#0000'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); })), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }), 110);
      const cone = join([[(() => { const g = new T.CylinderGeometry(.03, .17, .7, 12); g.translate(0, .38, 0); return g; })(), 0xff5a12], [(() => { const g = new T.CylinderGeometry(.085, .125, .16, 12); g.translate(0, .42, 0); return g; })(), 0xffffff], [box(.42, .05, .42, 0, .03, 0), 0x1a1a1a]]);
      const bar = join([[box(2.6, .3, .08, 0, .95, 0), 0xffffff], ...[-1, -.33, .33, 1].map(x => [box(.34, .3, .09, x, .95, .002), 0xe0261c]), [box(2.6, .3, .08, 0, .5, 0), 0xe0261c], [box(.09, 1.1, .5, -1.1, .5, 0), 0x55585c], [box(.09, 1.1, .5, 1.1, .5, 0), 0x55585c]]);
      const tyre = join([[(() => { const g = new T.TorusGeometry(.3, .13, 10, 20); g.rotateX(Math.PI / 2); g.translate(0, .14, 0); return g; })(), 0x17181a], [(() => { const g = new T.TorusGeometry(.3, .13, 10, 20); g.rotateX(Math.PI / 2); g.translate(.05, .4, .04); return g; })(), 0x202124]]);
      const crate = join([[box(.9, .8, .9, 0, .4, 0), 0xa9783f], [box(.94, .1, .94, 0, .08, 0), 0x7a5228], [box(.94, .1, .94, 0, .76, 0), 0x7a5228]]);
      this.obs = { cone: inst(cone, this.m.vc, 90), barrier: inst(bar, this.m.vc, 14), tyre: inst(tyre, this.m.vc, 24), crate: inst(crate, this.m.vc, 24) };
      const pg = new T.BufferGeometry(); this.pn = 260; this.pp = new Float32Array(this.pn * 3).fill(-999); this.pc = new Float32Array(this.pn * 3); pg.setAttribute('position', new T.BufferAttribute(this.pp, 3)); pg.setAttribute('color', new T.BufferAttribute(this.pc, 3)); this.points = new T.Points(pg, new T.PointsMaterial({ size: .06, vertexColors: true, transparent: true, depthWrite: false })); this.points.frustumCulled = false; this.scene.add(this.points); this.parts = Array.from({ length: this.pn }, () => ({ l: 0 })); this.pi = 0;
      const sg = new T.BufferGeometry(); this.sp = new Float32Array(120).fill(-999); sg.setAttribute('position', new T.BufferAttribute(this.sp, 3)); this.smoke = new T.Points(sg, new T.PointsMaterial({ size: 2.4, map: tex(cv(64, 64, g => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, '#ffffff66'); r.addColorStop(1, '#fff0'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); })), color: 0xc9c9c9, transparent: true, depthWrite: false, opacity: .5 })); this.smoke.frustumCulled = false; this.scene.add(this.smoke); this.sm = Array.from({ length: 40 }, () => ({ l: 0 })); this.si = 0;
      this.ahead = AHEAD; this.chunks = new Map(); this.M = new T.Matrix4(); this.Q = new T.Quaternion(); this.E = new T.Euler(0, 0, 0, 'YXZ'); this.V = new T.Vector3(); this.S = new T.Vector3(1, 1, 1); this.C = new T.Color(); this.o = {};
    }
    theme(k) {
      this.th = k; const t = THEMES[k]; const s = this.sky[k] || (this.sky[k] = (() => { const x = skyTex(k); return { x, env: this.pm.fromEquirectangular(x).texture }; })()); const night = k === 'night';
      this.scene.background = s.x; this.scene.environment = this.env = s.env; this.scene.fog.color.set(t.fog); this.hemi.color.set(t.sky); this.hemi.groundColor.set(t.gnd); this.hemi.intensity = t.hi; this.sun.color.set(t.light); this.sun.intensity = t.li; this.dir = new T.Vector3(...t.dir).normalize();
      this.beam.intensity = night ? 420 : 0; this.beam.visible = night; this.m.lamp.color.set(night ? 0xfff0c8 : 0xd8dce0); for (const q of Object.values(this.m)) if (q.envMapIntensity !== undefined) q.envMapIntensity = (q.metalness > .5 ? 1 : .35) * t.env; this.m.ground.envMapIntensity = .2 * t.env; this.paint.envMapIntensity = 1.4 * t.env; this.trim.envMapIntensity = 1.2 * t.env; for (const c of this.pcs) c.paint.envMapIntensity = 1.2 * t.env;
      this.fac?.forEach(m => { m.map.dispose(); m.emissiveMap?.dispose(); m.dispose(); }); this.fac = [0, 1, 2].map(i => { const x = tex(facade(i, night), 1, 4); return new T.MeshStandardMaterial({ map: x, roughness: .8, emissive: night ? 0xffffff : 0, emissiveMap: night ? x : null, emissiveIntensity: night ? .8 : 0, envMapIntensity: .4 * t.env }); });
      for (const c of this.chunks.values()) c.traverse(o => { if (o.userData.f !== undefined) o.material = this.fac[o.userData.f]; });
    }
    reset(track, marks) { for (const k of [...this.chunks.keys()]) this.kill(k); this.track = track; this.marks = marks || []; for (const p of this.parts) p.l = 0; for (const p of this.sm) p.l = 0; }
    kill(k) { const c = this.chunks.get(k); this.scene.remove(c); c.traverse(o => { if (o.userData.own) o.geometry.dispose(); if (o.isInstancedMesh) o.dispose(); }); this.chunks.delete(k); }
    strip(ci, off, y, uv, col) {
      const t = this.track, b = ci * CH, m = off.length, P = [], U = [], C = [], ix = [], X = t.X[b], Y = t.Y[b], Z = t.Z[b];
      for (let i = 0; i <= CH; i++) { const n = b + i, c = Math.cos(t.H[n]), s = Math.sin(t.H[n]); for (let j = 0; j < m; j++) { const d = off[j]; P.push(t.X[n] - X + c * d, t.Y[n] - Y + y(n * STEP, j, d), t.Z[n] - Z + s * d); const q = uv(n * STEP - (b * STEP), j, d); U.push(q[0], q[1]); if (col) C.push(...col(n * STEP, j, d)); } }
      for (let i = 0; i < CH; i++) for (let j = 0; j < m - 1; j++) { const a = i * m + j; ix.push(a, a + 1, a + m, a + 1, a + m + 1, a + m); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); if (col) g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setIndex(ix); g.computeVertexNormals(); return g;
    }
    gh(side, s, d) { const b = this.track.biome(s), a = b === 'city' ? 1.2 : b === 'fields' ? 5 : b === 'hills' ? 24 : 12, a0 = this.track.biome(s - 90), e0 = a0 === 'city' ? 1.2 : a0 === 'fields' ? 5 : a0 === 'hills' ? 24 : 12, f = smooth(0, 90, Math.max(0, s) % 1080), A = s < 1080 ? a : lerp(e0, a, f); return smooth(5, 62, d) * (fbm(s / 80 + side * 50, d / 40, 3) * 1.6 - .3) * A - .12 * Math.min(2, d); }
    build(ci) {
      const t = this.track, b = ci * CH, s0 = b * STEP; t.grow(b + CH + 2); const G = new T.Group(); G.position.set(t.X[b], t.Y[b], t.Z[b]); const W = this.m, r = rng(t.seed * 977 + ci * 31), bio = t.biome(s0 + 60);
      const add = (g, m, sh) => { const q = new T.Mesh(g, m); q.userData.own = 1; q.receiveShadow = true; q.castShadow = !!sh; G.add(q); };
      const rv = d => (d / 18.8 + .5), ru = (s, j, d) => [rv(d), s / 12];
      add(this.strip(ci, [-HALF, -3, 3, HALF], () => 0, ru), W.road); add(this.strip(ci, [OPP - HALF, OPP - 3, OPP + 3, OPP + HALF], () => 0, (s, j, d) => [rv(d - OPP), s / 12]), W.road);
      add(this.strip(ci, [-HALF - 1.1, -HALF - .85, -HALF - .7, -HALF - .4, -HALF - .25, 0 - HALF], (s, j) => [0, .3, .85, .85, .3, 0][j], (s, j) => [j, s]), W.wall, 1);
      const L0 = OPP - HALF, gr = [0, 3, 9, 19, 34, 54, 78, 104];
      const col = side => (s, j, d) => { const q = side > 0 ? d - HALF : L0 - d, n = fbm(s / 45 + side * 9, q / 30, 2) * 1.35, dry = bio === 'fields' ? .5 : .15; return [lerp(.3, .62, n * .6 + dry * .6) * .82, lerp(.4, .56, n * .7) * .82, lerp(.2, .26, n) * .82]; };
      add(this.strip(ci, gr.map(d => HALF + d), (s, j) => j === 7 ? -26 : this.gh(1, s, gr[j]), (s, j, d) => [d / 9, s / 10], col(1)), W.ground);
      add(this.strip(ci, gr.map(d => L0 - d).reverse(), (s, j) => j === 0 ? -26 : this.gh(-1, s, gr[7 - j]), (s, j, d) => [d / 9, s / 10], col(-1)), W.ground);
      for (const x of [HALF - .15, L0 + .15]) add(this.strip(ci, [x, x + .05, x - .03, x + .05, x], (s, j) => [.42, .5, .6, .7, .78][j], (s, j) => [j, s]), W.rail, 1);
      const M = this.M, place = (g, m, L, sh, f) => { if (!L.length) return; const q = new T.InstancedMesh(g, m, L.length); L.forEach((a, i) => { this.E.set(0, a.r || 0, 0); M.compose(this.V.set(a.x, a.y, a.z), this.Q.setFromEuler(this.E), this.S.set(a.sx || 1, a.sy || 1, a.sx || 1)); q.setMatrixAt(i, M); }); q.computeBoundingSphere(); q.castShadow = !!sh; if (f !== undefined) q.userData.f = f; G.add(q); };
      const pt = (s, x, y = 0) => { const p = t.at(s, x); return { x: p.x - G.position.x, y: p.y - G.position.y + y, z: p.z - G.position.z, r: -p.h }; };
      const posts = []; for (let i = 0; i < CH; i++) for (const x of [HALF - .1, L0 + .1]) posts.push(pt(s0 + i * STEP + 1, x)); place(this.postG, W.rail, posts);
      const lamps = [20, 60, 100].map(d => pt(s0 + d, -HALF - .55)); place(this.lampG, W.vc, lamps, 1); place(this.headG, W.lamp, lamps);
      const TR = [[], [], []], n = { forest: 64, hills: 46, fields: 13, city: 12 }[bio] * (this.phone ? .7 : 1); for (let i = 0; i < n; i++) { const side = r() < .55 ? 1 : -1, d = bio === 'city' ? 4 + r() * 5 : 5 + Math.pow(r(), 1.3) * 70, s = s0 + r() * CHL, q = pt(s, side > 0 ? HALF + d : L0 - d, this.gh(side, s, d) - .3), k = bio === 'hills' ? 0 : bio === 'city' ? 1 : r() < (bio === 'forest' ? .55 : .1) ? 0 : r() < .7 ? 1 : 2, h = (k === 0 ? 9 : 7) + r() * 7; TR[k].push({ ...q, r: r() * 6, sx: h * (k === 0 ? .62 : k === 1 ? 1 : .8), sy: h }); }
      for (let i = 0; i < 16; i++) { const side = i % 2 ? 1 : -1, d = 2 + r() * 14, s = s0 + r() * CHL; TR[1].push({ ...pt(s, side > 0 ? HALF + d : L0 - d, this.gh(side, s, d) - .75), r: r() * 6, sx: 2 + r() * 1.6, sy: 1.8 + r() * 1.2 }); }
      TR.forEach((L, k) => place(this.quad, this.trees[k], L, 1));
      if (bio === 'city') { const B = [[], [], []]; for (let i = 0; i < 5; i++) for (const side of [1, -1]) for (const row of [0, 1]) { const d = 24 + r() * 7 + row * 26, s = s0 + 12 + i * 24; B[(r() * 3) | 0].push(pt(s, side > 0 ? HALF + d : L0 - d, -1)); } B.forEach((L, k) => place(this.blocks[k], this.fac[k], L, 1, k)); }
      const CV = [[], []]; for (let i = 0; i < CH; i += 4) { const k = t.K[b + i]; if (Math.abs(k) > .0043) { const q = pt(s0 + i * STEP, k > 0 ? L0 - 1.2 : HALF + 1.2); if (k < 0) q.y += .1; CV[k > 0 ? 0 : 1].push(q); } } CV.forEach((L, k) => place(this.chevG, this.chev[k], L));
      const gantry = (s, mat) => { const p = pt(s, 0), g = new T.Group(); g.position.set(p.x, p.y, p.z); g.rotation.y = p.r; for (const x of [-HALF - .5, HALF + .8]) { const q = new T.Mesh(this.box, W.sign); q.scale.set(.3, 7.4, .3); q.position.set(x, 3.7, 0); q.castShadow = true; g.add(q); } const q = new T.Mesh(this.box, W.sign); q.scale.set(HALF * 2 + 1.5, .3, .3); q.position.set(.15, 7.2, 0); g.add(q); const f = new T.Mesh(this.box, [W.sign, W.sign, W.sign, W.sign, mat, W.sign]); f.scale.set(9.2, 2.3, .14); f.position.set(0, 6.9, .28); f.castShadow = true; g.add(f); G.add(g); };
      if (ci % 8 === 5 && !this.marks.length) gantry(s0 + 60, this.signs[(ci >> 3) % 4]); for (const m of this.marks) if (m.s >= s0 && m.s < s0 + CHL) { this.mark[m.t] ||= new T.MeshStandardMaterial({ map: tex(signCv(m.t, '', '#b52822')), roughness: .6, emissive: 0xffffff, emissiveMap: null, emissiveIntensity: .06 }); gantry(m.s, this.mark[m.t]); }
      this.scene.add(G); this.chunks.set(ci, G);
    }
    // at: the road position of every camera; the nearest missing piece is built first
    stream(at, all) { const A = at.map(s => Math.floor(s / CHL)), ah = this.ahead; for (const k of [...this.chunks.keys()]) if (!A.some(c => k >= c - BEHIND && k <= c + ah)) this.kill(k); for (let d = -BEHIND; d <= ah; d++) for (const c of A) if (c + d >= 0 && !this.chunks.has(c + d)) { this.build(c + d); if (!all) return; } }
    only(s) { const c = Math.floor(s / CHL); for (const [k, g] of this.chunks) g.visible = k >= c - BEHIND && k <= c + this.ahead; }
    players(n) { this.ahead = n > 2 ? AHEAD - 3 : n > 1 ? AHEAD - 1 : AHEAD; this.scene.fog.near = n > 2 ? 70 : 90; this.scene.fog.far = CHL * this.ahead - 40; }
    put(mesh, i, e, y = 0, sx = 1, sy = 1, sz = 1) { const o = this.track.at(e.s, e.x, this.o), g = this.org; this.E.set((e.rx || 0) + Math.atan(o.sl) * (e.opp ? -1 : 1), -o.h + (e.opp ? Math.PI : 0) - (e.yaw || 0), e.rz || 0); this.M.compose(this.V.set(o.x - g.x, o.y - g.y + (e.y || 0) + y, o.z - g.z), this.Q.setFromEuler(this.E), this.S.set(sx, sy, sz)); mesh.setMatrixAt(i, this.M); }
    entities(cars, obs, me, mates = []) {
      const p = this.track.at(me.s, 0); this.org = { x: p.x, y: p.y, z: p.z }; const all = [this.blob, ...Object.values(this.obs)]; let b = 0; const n = [0, 0, 0, 0], night = this.th === 'night';
      for (const c of cars) { const k = c.kind, i = n[k]++, m = this.cars[k]; if (i > 21) continue; for (const q of [m.body, m.trim, m.lights]) this.put(q, i, c); m.body.setColorAt(i, this.C.set(c.col)); m.lights.setColorAt(i, this.C.setScalar(c.brake ? 1.7 : night ? 1 : .45)); if (b < 110) this.put(this.blob, b++, c, .04, c.w * 1.35, 1, c.len * 1.18); }
      this.cars.forEach((m, k) => { for (const q of [m.body, m.trim, m.lights]) { q.count = Math.min(22, n[k]); q.position.set(p.x, p.y, p.z); q.instanceMatrix.needsUpdate = true; if (q.instanceColor) q.instanceColor.needsUpdate = true; } });
      const on = { cone: 0, barrier: 0, tyre: 0, crate: 0 }; for (const m of mates) this.put(this.blob, b++, { s: m.s, x: m.x, yaw: m.psi }, .04, 2.5, 1, 5.4); for (const o of obs) { const q = this.obs[o.t]; if (on[o.t] >= q.instanceMatrix.count) continue; this.put(q, on[o.t]++, o); if (!o.hit && b < 110) this.put(this.blob, b++, o, .03, o.t === 'barrier' ? 3 : 1, 1, 1); }
      for (const k in on) this.obs[k].count = on[k]; this.blob.count = b; for (const q of all) { q.position.set(p.x, p.y, p.z); q.instanceMatrix.needsUpdate = true; }
    }
    spark(x, y, z, vx, vy, vz, c, l) { const p = this.parts[this.pi = (this.pi + 1) % this.pn]; Object.assign(p, { x, y, z, vx, vy, vz, l }); this.C.set(c).toArray(this.pc, this.pi * 3); }
    puff(x, y, z) { Object.assign(this.sm[this.si = (this.si + 1) % 40], { x, y, z, l: 1 }); }
    fx(dt) { this.parts.forEach((p, i) => { if (p.l > 0) { p.l -= dt; p.vy -= 9.8 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; } const d = p.l > 0; this.pp[i * 3] = d ? p.x : 0; this.pp[i * 3 + 1] = d ? p.y : -9999; this.pp[i * 3 + 2] = d ? p.z : 0; }); this.points.geometry.attributes.position.needsUpdate = this.points.geometry.attributes.color.needsUpdate = true;
      this.sm.forEach((p, i) => { if (p.l > 0) { p.l -= dt * .9; p.y += dt * .8; } const d = p.l > 0; this.sp[i * 3] = d ? p.x : 0; this.sp[i * 3 + 1] = d ? p.y : -9999; this.sp[i * 3 + 2] = d ? p.z : 0; }); this.smoke.geometry.attributes.position.needsUpdate = true; }
  }

  /* ---------- the cockpit ---------- */
  class Cockpit {
    constructor(world) {
      this.w = world; const S = this.scene = new T.Scene(); this.cam = new T.PerspectiveCamera(58, 1, .02, 12); this.hemi = new T.HemisphereLight(0xffffff, 0x222222, 1); this.sun = new T.DirectionalLight(0xffffff, 1); S.add(this.hemi, this.sun); this.glow = new T.PointLight(0xffd9a8, 0, 2.2, 1.6); this.glow.position.set(.1, -.02, -.42); S.add(this.glow);
      const m = (c, r = .75, me = 0, e = .5) => new T.MeshStandardMaterial({ color: c, roughness: r, metalness: me, envMapIntensity: e }), soft = this.soft = m(0x45464d, .82, 0, .5), dark = m(0x26272c, .5), trim = m(0xb9bec6, .3, .8, 1), leather = m(0x3a3b42, .45, .05, .8), skin = m(0x9a5f38, .7, 0, .5); this.mats = [soft, dark, trim, leather, skin];
      const add = (g, mt, p = S) => { const q = new T.Mesh(g, mt); p.add(q); return q; };
      const prof = (pts, x0, x1, bevel = .012) => { const s = new T.Shape(); pts.forEach(([z, y], i) => i ? s.lineTo(z, y) : s.moveTo(z, y)); const g = new T.ExtrudeGeometry(s, { depth: x1 - x0, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3 }); g.rotateY(-Math.PI / 2); g.translate(x1, 0, 0); return g; };
      // extruding turns shape-x into +z here, so profile points are written as [z, y]
      add(prof([[-.66, -.75], [-.62, -.33], [-.68, -.235], [-.8, -.205], [-1.0, -.225], [-1.28, -.3], [-1.28, -.75]], -1.15, 1.75), soft);
      add(prof([[-.6, -.44], [-.6, -.335], [-.635, -.33], [-.635, -.45]], .3, 1.7, .006), skin); add(prof([[-.592, -.325], [-.592, -.318], [-.63, -.31], [-.63, -.32]], .3, 1.7, .001), trim);
      { const s = new T.Shape(); s.moveTo(-.25, -.12); s.lineTo(-.235, .015); s.quadraticCurveTo(0, .105, .235, .015); s.lineTo(.25, -.12); s.lineTo(.225, -.12); s.lineTo(.212, 0); s.quadraticCurveTo(0, .08, -.212, 0); s.lineTo(-.225, -.12); const g = new T.ExtrudeGeometry(s, { depth: .2, bevelEnabled: true, bevelSize: .006, bevelThickness: .006, bevelSegments: 2 }); g.translate(0, -.235, -.79); add(g, dark); }
      this.gc = cv(768, 300, () => {}); this.gt = tex(this.gc); const gm = this.gm = new T.MeshBasicMaterial({ map: this.gt, toneMapped: false }); const g = add(new T.PlaneGeometry(.345, .135), gm); g.position.set(0, -.272, -.622); g.rotation.x = -.3;
      this.nc = cv(384, 256, () => {}); this.nt = tex(this.nc); const tb = add(new T.BoxGeometry(.25, .17, .014), dark); tb.position.set(.385, -.2, -.585); tb.rotation.set(-.1, -.3, 0); const ts = add(new T.PlaneGeometry(.236, .157), this.tm = new T.MeshBasicMaterial({ map: this.nt, toneMapped: false })); ts.position.z = .0075; tb.add(ts);
      for (const x of [.68, .84, -.42]) { const v = add(new T.BoxGeometry(.13, .055, .02), dark); v.position.set(x, -.285, -.635); for (let i = 0; i < 4; i++) { const l = add(new T.BoxGeometry(.12, .004, .008), trim); l.position.set(x, -.305 + i * .013, -.622); } }
      // bonnet in front of the glass
      { const g = new T.PlaneGeometry(1.7, 1.5, 24, 14), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), v = p.getY(i) / 1.5 + .5, e = Math.abs(x) / .85; p.setXYZ(i, x * (1 - v * .1), -.285 - v * .075 - Math.pow(e, 5) * .09 - Math.pow(v, 6) * .08 + Math.exp(-((Math.abs(x) - .42) ** 2) / .004) * .008, -1.25 - v * 1.35); } g.computeVertexNormals(); this.bon = new T.MeshPhysicalMaterial({ color: 0xc92a1c, metalness: .1, roughness: .4, clearcoat: .35, clearcoatRoughness: .2, side: T.DoubleSide }); add(g, this.bon).position.x = .33; }
      this.L = new T.Group(); this.Rr = new T.Group(); S.add(this.L, this.Rr);
      const beam = (a, b, r, mt, p) => { const A = new T.Vector3(...a), B = new T.Vector3(...b), q = add(new T.CylinderGeometry(r, r * 1.15, A.distanceTo(B), 10), mt, p); q.position.copy(A).lerp(B, .5); q.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), B.sub(A).normalize()); q.scale.z = 1.7; return q; };
      beam([-.55, -.3, -.98], [-.47, .55, -.42], .016, soft, this.L); beam([.55, -.3, -.98], [.47, .55, -.42], .016, soft, this.Rr);
      const roof = add(new T.BoxGeometry(3, .06, .5), soft); roof.position.set(.2, .405, -.55); roof.rotation.x = .18; for (const [q, k] of [[this.L, -1], [this.Rr, 1]]) { const sill = add(new T.BoxGeometry(.6, .4, 1.1), soft, q); sill.position.set(k * .98, -.46, -.5); const l = add(new T.BoxGeometry(.03, .012, 1), trim, q); l.position.set(k * .69, -.255, -.5); }
      // mirrors share one rear view; each shows its own part, flipped like a real mirror
      this.rt = new T.WebGLRenderTarget(640, 200, { type: T.HalfFloatType, samples: world.phone ? 0 : 2 }); this.rear = new T.PerspectiveCamera(26, 3.2, .3, 420); this.rear.rotation.order = 'YXZ'; const mm = this.mm = new T.MeshBasicMaterial({ map: this.rt.texture });
      const mirror = (w, h, u0, u1, v0, v1, p, x, y, z, ry) => { const q = new T.Group(); q.position.set(x, y, z); q.rotation.y = ry; p.add(q); const s = new T.Shape(), R = h * .3, W = w / 2, H = h / 2; s.moveTo(-W + R, -H); s.lineTo(W - R, -H); s.quadraticCurveTo(W, -H, W, -H + R); s.lineTo(W, H - R); s.quadraticCurveTo(W, H, W - R, H); s.lineTo(-W + R, H); s.quadraticCurveTo(-W, H, -W, H - R); s.lineTo(-W, -H + R); s.quadraticCurveTo(-W, -H, -W + R, -H);
        const c = add(new T.ExtrudeGeometry(s, { depth: .03, bevelEnabled: true, bevelSize: .012, bevelThickness: .012, bevelSegments: 3 }), p === S ? dark : this.bon, q); c.position.z = -.045; const g = new T.ShapeGeometry(s, 6), a = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < a.count; i++) uv.setXY(i, 1 - lerp(u0, u1, a.getX(i) / w + .5), lerp(v0, v1, a.getY(i) / h + .5)); add(g, mm, q).position.z = .002; return q; };
      mirror(.2, .125, .0, .46, .04, .96, this.L, -.7, -.13, -.9, .3); mirror(.2, .125, .54, 1, .04, .96, this.Rr, .7, -.13, -.9, -.3); mirror(.235, .062, .1, .9, .16, .82, S, .24, .255, -.68, -.2); beam([.24, .28, -.7], [.25, .42, -.74], .007, dark, S);
      // wheel
      const wh = this.wheel = new T.Group(), tl = new T.Group(); tl.position.set(0, -.335, -.52); tl.rotation.x = -.3; tl.add(wh); S.add(tl); add(new T.TorusGeometry(.182, .0165, 16, 56), leather, wh); const mk = add(new T.TorusGeometry(.182, .0174, 16, 14, .14), m(0xd8382a, .6), wh); mk.rotation.z = Math.PI / 2 - .07;
      for (const [a, l] of [[0, 1], [Math.PI, 1], [-Math.PI / 2, 1]]) { const s = add(new T.BoxGeometry(.135, a === -Math.PI / 2 ? .05 : .034, .014), a === -Math.PI / 2 ? trim : leather, wh); s.position.set(Math.cos(a) * .115, Math.sin(a) * .115, -.012); s.rotation.z = a; }
      const hub = add(new T.SphereGeometry(.062, 24, 16), leather, wh); hub.scale.set(1.15, .95, .4); const bd = add(new T.TorusGeometry(.02, .0025, 8, 24), trim, wh); bd.position.z = .026; for (const x of [-.09, .09]) for (const y of [-.007, .007]) { const b = add(new T.BoxGeometry(.018, .009, .006), trim, wh); b.position.set(x, y, 0); }
      this.cr = add(new T.PlaneGeometry(1.5, .8), new T.MeshBasicMaterial({ map: tex(cv(1024, 512, g => { const r = rng(5); for (const [cx, cy, R] of [[690, 220, 300], [250, 130, 210], [520, 380, 240]]) { for (let i = 0; i < 17; i++) { let a = i / 17 * 6.28 + r() * .3, x = cx, y = cy; g.strokeStyle = `rgba(255,255,255,${.35 + r() * .5})`; g.lineWidth = .8 + r() * 1.6; g.beginPath(); g.moveTo(x, y); const L = R * (.4 + r() * .7); for (let d = 0; d < L; d += 22) { a += (r() - .5) * .42; g.lineTo(x += Math.cos(a) * 22, y += Math.sin(a) * 22); } g.stroke(); } for (let q = 14; q < R * .5; q += 18) { g.globalAlpha = .35; g.beginPath(); for (let i = 0; i <= 17; i++) { const a = i / 17 * 6.28; g.lineTo(cx + Math.cos(a) * q * (.8 + r() * .4), cy + Math.sin(a) * q * (.8 + r() * .4)); } g.stroke(); g.globalAlpha = 1; } } })), transparent: true, opacity: 0, depthWrite: false })); this.cr.position.set(.1, .1, -1); this.cr.visible = false;
      this.slots = [{ gc: this.gc, gt: this.gt, nc: this.nc, nt: this.nt, rt: this.rt }]; this.tip = 0;
    }
    use(i) { const s = this.slots[i] ||= (() => { const gc = cv(768, 300, () => {}), nc = cv(384, 256, () => {}); return { gc, gt: tex(gc), nc, nt: tex(nc), rt: new T.WebGLRenderTarget(480, 150, { type: T.HalfFloatType }) }; })(); Object.assign(this, s); this.gm.map = s.gt; this.tm.map = s.nt; this.mm.map = s.rt.texture; }
    theme() { const t = THEMES[this.w.th], n = this.w.th === 'night'; this.scene.environment = this.w.env; this.hemi.color.set(t.sky); this.hemi.groundColor.set(n ? 0x1c2130 : 0x6a625a); this.hemi.intensity = n ? .9 : 2.1; this.glow.intensity = n ? .16 : .1; this.sun.color.set(t.light); this.sun.intensity = n ? .2 : 1.3; this.sun.position.copy(this.w.dir); for (const m of this.mats) m.envMapIntensity = (m.metalness > .5 ? 1 : .3) * t.env; this.bon.envMapIntensity = .8 * t.env; }
    size(a) { this.cam.aspect = a; this.cam.fov = a < 1.45 ? 66 : a > 2.7 ? 45 : 58; this.tip = a > 2.7 ? .06 : 0; this.cam.updateProjectionMatrix(); const hw = Math.tan(this.cam.fov * Math.PI / 360) * a * .9, x = clamp(hw - .16, .42, .86); this.L.position.x = -(x - .7); this.Rr.position.x = x - .7; }
    gauges(g) {
      const c = this.gc.getContext('2d'), n = this.w.th === 'night', dial = (x, v, max, st, red, txt, unit) => { const a0 = 2.35, a1 = 6.93; c.lineCap = 'butt'; c.strokeStyle = '#2a2c33'; c.lineWidth = 12; c.beginPath(); c.arc(x, 158, 124, a0, a1); c.stroke(); if (red) { c.strokeStyle = '#d8281c'; c.beginPath(); c.arc(x, 158, 124, lerp(a0, a1, red / max), a1); c.stroke(); }
        c.textAlign = 'center'; c.textBaseline = 'middle'; for (let k = 0; k <= max + .001; k += st / 2) { const a = lerp(a0, a1, k / max), big = Math.abs(k / st - Math.round(k / st)) < .01; c.strokeStyle = '#f2f2ee'; c.lineWidth = big ? 5 : 2; c.beginPath(); c.moveTo(x + Math.cos(a) * 128, 158 + Math.sin(a) * 128); c.lineTo(x + Math.cos(a) * (big ? 106 : 114), 158 + Math.sin(a) * (big ? 106 : 114)); c.stroke(); if (big) { c.fillStyle = '#f2f2ee'; c.font = '700 21px Figtree,Arial'; c.fillText(Math.round(k), x + Math.cos(a) * 86, 158 + Math.sin(a) * 86); } }
        const a = lerp(a0, a1, clamp(v / max, 0, 1.02)); c.strokeStyle = '#ff4a2e'; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - Math.cos(a) * 16, 158 - Math.sin(a) * 16); c.lineTo(x + Math.cos(a) * 108, 158 + Math.sin(a) * 108); c.stroke(); c.fillStyle = '#17181c'; c.beginPath(); c.arc(x, 158, 30, 0, 7); c.fill(); c.strokeStyle = '#555961'; c.lineWidth = 3; c.stroke(); c.fillStyle = '#c9ccd2'; c.font = '700 20px Figtree,Arial'; c.fillText(unit, x, 262); if (txt) { c.font = '800 40px Figtree,Arial'; c.fillStyle = '#fff'; c.fillText(txt, x, 224); } };
      c.fillStyle = n ? '#0a0c12' : '#0e0f12'; c.fillRect(0, 0, 768, 300); dial(156, g.sp, g.mph ? 160 : 260, g.mph ? 20 : 40, 0, String(Math.round(g.sp)), g.mph ? 'mph' : 'km/h'); dial(612, g.rpm / 1000, 8, 1, 6.6, '', 'x1000 rpm'); c.fillStyle = '#ffc917'; c.font = '400 84px "Lilita One",Figtree,Arial'; c.fillText(g.gear, 384, 118); c.fillStyle = '#c9ccd2'; c.font = '700 22px Figtree,Arial'; c.fillText(g.l1, 384, 190); c.fillStyle = '#fff'; c.font = '800 28px Figtree,Arial'; c.fillText(g.l2, 384, 224); if (g.warn) { c.fillStyle = '#ff4a2e'; c.font = '800 22px Figtree,Arial'; c.fillText('CHECK CAR', 384, 264); } this.gt.needsUpdate = true;
    }
    map(tr, me, cars) { const c = this.nc.getContext('2d'), p = tr.at(me.s, me.x), ch = Math.cos(p.h), sh = Math.sin(p.h), P = (s, x) => { const q = tr.at(s, x), dx = q.x - p.x, dz = q.z - p.z; return [192 + (dx * ch + dz * sh) * .62, 214 + (-dx * sh + dz * ch) * .62]; }; c.fillStyle = '#1b2a2c'; c.fillRect(0, 0, 384, 256); c.lineJoin = 'round'; for (const [w, k] of [[24, '#0e1718'], [15, '#e9eef0']]) { c.strokeStyle = k; c.lineWidth = w; c.beginPath(); for (let s = Math.max(0, me.s - 80); s < me.s + 480; s += 12) c.lineTo(...P(s, 0)); c.stroke(); } c.fillStyle = '#f0443a'; for (const t of cars) if (!t.opp) { const [x, y] = P(t.s, t.x); c.beginPath(); c.arc(x, y, 4, 0, 7); c.fill(); } c.fillStyle = '#1f5cff'; c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.moveTo(192, 198); c.lineTo(204, 226); c.lineTo(192, 219); c.lineTo(180, 226); c.closePath(); c.fill(); c.stroke(); this.nt.needsUpdate = true; }
  }

  /* ---------- the game ---------- */
  const PAINT = ['#c8ccd0', '#f1f1ec', '#1c1f26', '#5c6670', '#8e1f1b', '#1f4b8f', '#2f5e46', '#b9843a', '#7c8794'], GEARS = [14, 24, 35, 46, 57, 90];
  const mmss = t => { const m = Math.floor(t / 60), s = (t % 60).toFixed(2).padStart(5, '0'); return m + ':' + s; };
  // opts: solo, phone, touch, audio(), muted(), remote(), driver(), canNext(), next(), lost(), status(obj), exit()
  // for split screen: line() who would race now, crew() fixes them for this race, here(pid), won(pid), canSplit(), split(), toggle()
  function open(opts) {
    const root = document.createElement('div'); root.className = 'dr nopedals'; document.body.append(root); const gl = document.createElement('canvas'); gl.className = 'gl'; root.append(gl);
    const hud = document.createElement('div'); hud.className = 'fill'; hud.innerHTML = '<div class="flash"></div><div class="chips"></div><div class="cond" hidden><i></i></div><div class="views"></div><div class="count" hidden></div>'; root.append(hud);
    const q = s => root.querySelector(s), best = store.get('ca-road-best', { endless: null, challenge: null, free: null, trial: {} });
    // Everything on the road is shared (W). Each player (P) inherits from it and adds their own car; G is the player being worked on.
    let W = null, P = [], multi = false, box2 = { w: 1, h: 1 }; const views = {}, snds = [], ord = n => n + (['th', 'st', 'nd', 'rd'][n] || 'th'), each = f => { for (const p of P) { G = p; f(p); } G = P[0]; };
    let R, world, pit, snd = null, ph = 'load', mode = 'endless', course = COURSES[0], G = null, raf = 0, last = 0, frame = 0, closed = false, panelUp = false, pace = Pacer(.5), warmed = '', ratio = 1, statT = 0, note = '';
    const timed = () => mode === 'trial' || mode === 'race'; // both run one course to a finish line
    const keys = {}; let kx = 0;
    const ctl = Drive.controls(root, c => cmd(c)); ctl.mode();
    const spd = v => v * (set.units === 'mph' ? 2.23694 : 3.6), un = () => set.units === 'mph' ? 'mph' : 'km/h', dist = m => set.units === 'mph' ? (m / 1609.34).toFixed(2) + ' mi' : m < 1000 ? Math.round(m) + ' m' : (m / 1000).toFixed(2) + ' km';
    const bests = () => { const b = { endless: best.endless && 'Best: ' + best.endless.score.toLocaleString('en') + ' points', challenge: best.challenge && 'Best: level ' + best.challenge.level + ', ' + best.challenge.score.toLocaleString('en') + ' points', free: best.free && 'Top speed: ' + Math.round(spd(best.free.top)) + ' ' + un() }; const t = Object.keys(best.trial).length; if (t) b.trial = t + ' of ' + COURSES.length + ' courses finished'; for (const c of COURSES) if (best.trial[c.id]) b[c.id] = 'Best: ' + mmss(best.trial[c.id].t); return b; };
    const flash = (t, h) => Drive.toast(multi && G?.el ? G.el : root, t, h);
    // where each player's picture goes: whole screen, two halves, or four quarters
    const rect = i => { const { w, h } = box2, n = P.length; return n < 2 ? [0, 0, w, h] : n === 2 ? [i * w / 2, 0, w / 2, h] : [(i % 2) * w / 2, (i >> 1) * h / 2, w / 2, h / 2]; };
    function size() { const s = Drive.fit(root); if (!R) return; const cap = set.quality === 'high' ? 2 : set.quality === 'low' ? .75 : opts.phone ? 1.5 : 1.5; R.setPixelRatio(Math.min(cap, devicePixelRatio || 1) * ratio); R.setSize(s.w, s.h, false); box2 = s; }
    function state(p) { ph = p; const run = p === 'run' || p === 'count', drv = opts.driver(); const own = multi ? P.some(p => p.pid === 'kb') : !drv.remote; root.classList.toggle('nopedals', !run || !opts.touch || !own); root.classList.toggle('split', multi); ctl.tools(run ? [...(multi ? [] : ['view']), 'pause', 'restart', 'settings', 'exit'] : []); q('[data-c=centre]').hidden ||= !opts.touch || !own; if (!run) ctl.rest(); q('.count').hidden = p !== 'count'; hud.style.visibility = p === 'menu' || p === 'load' ? 'hidden' : ''; gl.style.filter = p === 'menu' ? 'blur(3px)' : ''; status(1); }
    const menuOpt = () => { const d = opts.driver(), l = opts.line?.() || []; if (l.length > 1) return { best: bests(), next: opts.canNext(), split: 1, n: l.length, note: (note ? note + ' ' : '') + `<b>${l.map(p => esc(p.name)).join(', ')}</b> race together. The screen splits so everyone gets their own view.` }; return { best: bests(), next: opts.canNext(), split: opts.canSplit?.() ? 0 : undefined, note: note || (opts.solo ? '' : `Driver: <b>${esc(d.name)}</b>. ${d.remote ? 'The phone is the steering wheel.' : 'Arrow keys to drive, Space for the handbrake.'}`) }; };
    const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
    function menu() { state('menu'); Drive.panel(root, Drive.html.menu(menuOpt()), cmd); }
    function status(now) {
      const n = performance.now(); if (!now && n - statT < 200) return; statT = n; const d = opts.driver(), l = opts.line?.() || [], racing = multi && ph !== 'menu' && ph !== 'load', ps = {}, was = G;
      if (racing) each(p => { ps[p.pid] = { sp: Math.round(spd(p.v)), tx: p.gone ? p.res || '' : chips().slice(1, 3).map(c => c[0] + ' ' + c[1]).join(', '), rt: p.rt || '', rs: p.rs || '' }; }); else if (l.length > 1) for (const p of l) ps[p.pid] = {}; G = was;
      opts.status({ ph, sp: G ? Math.round(spd(G.v)) : 0, un: set.units, tx: G ? chips().slice(1, 3).map(c => c[0] + ' ' + c[1]).join(', ') : '', next: opts.canNext() ? 1 : 0, rt: G?.title || '', rs: G?.sum || '', drv: d.pid || null, bn: d.name, ...(Object.keys(ps).length ? { ps, n: Object.keys(ps).length } : {}), split: l.length > 1 ? 1 : opts.canSplit?.() ? 0 : null });
    }

    /* ----- a run ----- */
    function begin() {
      const crew = opts.crew?.() || null, was = P.length; if (!crew && mode === 'race') mode = 'trial'; if (!snds.length) { const ac = opts.audio(); if (ac) try { snds.push(snd = new Sound(ac)); } catch { snd = null; } }
      if (crew && snd) while (snds.length < crew.length) try { snds.push(new Sound(snd.ac)); } catch { break; }
      const tm = set.time !== 'auto' ? set.time : { endless: 'sunset', free: 'day', challenge: 'day', trial: course.time, race: course.time }[mode];
      const tr = new Track(timed() ? course.seed : 1 + (Math.random() * 1e6 | 0), timed() ? course.tight : mode === 'free' ? 1 / 220 : 1 / 260);
      const marks = timed() ? [{ s: 34, t: 'START' }, ...[.25, .5, .75].map((f, i) => ({ s: course.len * f, t: 'CHECKPOINT ' + (i + 1) })), { s: course.len, t: 'FINISH' }] : [];
      W = { tr, marks, cars: [], obs: [], shut: [], next: 420, over: 0, done: 0, t: 0, r: rng(timed() ? course.seed + 5 : Math.random() * 1e6 | 0) };
      multi = !!crew; P = (crew || [{ pid: opts.driver().pid, name: '', col: '#d22a1c' }]).map((q, i, a) => Object.assign(Object.create(W), { i, pid: q.pid, name: q.name, col: q.col, el: hud, view: views[q.pid] || set.view, s: 26, x: a.length < 2 ? 1.85 : a.length < 3 ? [-1.85, 1.85][i] : LANES[i], v: 0, psi: 0, chi: 0, st: 0, drift: 0, rpm: 900, gear: 0, load: 0, t: 0, score: 0, bonus: 0, dmg: 0, lvl: 1, topv: 0, top: 62, cp: 0, splits: [], shake: 0, flash: 0, roll: 0, pit: 0, scrape: 0, crack: 0, end: 0, gone: 0, idle: 0, cnt: 3.6, title: '', sum: '' })); G = P[0];
      P.forEach((p, i) => { const c = world.pcs[i]; c.paint.color.set(p.col); p.snd = snds[i] || snd; }); if (was !== P.length) { size(); shadows(); } world.players(P.length); hudBuild();
      world.reset(tr, marks); if (world.th !== tm) { world.theme(tm); pit.theme(); } world.stream([G.s], true);
      const n = density(); for (let i = 0; i < n; i++) spawn(90 + i * 480 / Math.max(1, n) + rnd(0, 25), 1); for (let i = 0; i < (multi ? P.length * 5 : 9); i++) G.cars.push(mk({ opp: 1, own: i % P.length, s: rnd(0, 700), x: OPP + [-5.55, -1.85, 1.85, 5.55][i % 4], v: rnd(24, 34) }));
      if (warmed !== world.th) { warmed = world.th; warmUp(R, world.scene); warmUp(R, pit.scene); }
      Drive.panel(root, ''); panelUp = false; pace.rest(); state('count'); each(hudDraw);
    }
    const density = () => mode === 'free' ? { off: 0, light: 5, normal: 9, heavy: 15 }[set.traffic] : mode === 'race' ? 2 : timed() ? 5 : mode === 'challenge' ? Math.min(18, 5 + G.lvl * 1.7) | 0 : Math.min(15, 7 + G.s / 900) | 0;
    function mk(o) { const k = o.kind ?? (Math.random() < .5 ? 0 : Math.random() < .5 ? 1 : Math.random() < .55 ? 2 : 3), K = world.kinds[k]; return { kind: k, len: K.len, w: K.w, col: k === 3 ? ['#b52822', '#1f4b8f', '#e8e6df', '#2f5e46'][Math.random() * 4 | 0] : PAINT[Math.random() * PAINT.length | 0], v0: o.v, lc: rnd(3, 10), yaw: 0, hit: 0, vx: 0, brake: 0, ...o }; }
    function spawn(ds, first) {
      const s = G.s + ds, L = shuffle([0, 1, 2, 3]); for (const l of L) { const x = LANES[l]; if (s < 5 || G.shut.some(c => c.l === l && s > c.a - 70 && s < c.b + 10)) continue; if (G.cars.some(c => !c.opp && Math.abs(c.s - s) < 26 && Math.abs(c.x - x) < 2.5)) continue;
        if (first && ds < 160 && P.some(p => Math.abs(x - p.x) < 1)) continue; if (multi && P.some(p => !p.gone && Math.abs(p.s - s) < 70)) return; // keep at least one lane open beside any pair of cars
        if (G.cars.filter(c => !c.opp && Math.abs(c.s - s) < 20).length >= 2) return; let v = [31, 28, 25, 21][l] + rnd(-2, 3) + (mode === 'challenge' ? G.lvl * .8 : 0); if (ds < 0) v = Math.max(v, G.v + 5); const kind = Math.random() < .5 ? 0 : Math.random() < .5 ? 1 : l > 1 && Math.random() < .55 ? 3 : 2; G.cars.push(mk({ s, x, l, v, kind })); return; }
    }
    const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
    function hazards() {
      if (mode === 'free' && set.traffic === 'off') return; const lead = Math.max(...P.map(p => p.s)), lvl = Math.max(...P.map(p => p.lvl)); while (W.next < lead + 640) { const s = W.next, r = W.r, l = r() * 4 | 0, x = LANES[l], O = (t, a, b) => G.obs.push({ t, s: a, x: b, y: 0, yaw: t === 'tyre' ? r() * 6 : (r() - .5) * .3, hw: { cone: .2, barrier: 1.3, tyre: .45, crate: .5 }[t], hl: { cone: .2, barrier: .25, tyre: .45, crate: .5 }[t], hit: 0 });
        if (timed() && s > course.len - 60) { W.next = Infinity; break; }
        if (r() < .55) { const edge = l < 2 ? -1 : 1, L = edge < 0 ? 0 : 3, X = LANES[L]; for (let i = 0; i < 6; i++) O('cone', s + i * 5, X + edge * (1.85 - i * .72)); for (let i = 0; i < 8; i++) O('cone', s + 32 + i * 6, X - edge * 1.75); O('barrier', s + 34, X); O('barrier', s + 58, X); G.shut.push({ l: L, a: s, b: s + 82 }); } else { const t = r() < .5 ? 'tyre' : 'crate'; for (let i = 0; i < 2 + (r() * 2 | 0); i++) O(t, s + i * 2.4, x + (r() - .5) * 1.6); G.shut.push({ l, a: s - 2, b: s + 8 }); }
        const lv = mode === 'challenge' ? lvl : 1; W.next += (timed() ? 330 : 430 + r() * 260) / (1 + (lv - 1) * .16); }
    }
    function hurt(d, big) { if (G.hk) { G.shake = Math.max(G.shake, .2); G.snd?.hit(.35); if (big) debris(); return; } if (mode !== 'free' && !timed()) G.dmg += d * (set.assist ? .85 : 1); if (d > 2) { G.shake = Math.max(G.shake, Math.min(1, d / 26)); G.flash = Math.min(.8, d / 40); G.snd?.hit(clamp(d / 30, .15, 1)); } if (G.dmg > 45 || d > 34) G.crack = clamp((G.dmg - 30) / 70, .3, .85); if (big) debris(); if (G.dmg >= 100 && !G.end) { G.end = .01; flash('Wrecked', 1); } }
    function debris() { const p = G.tr.at(G.s + 2.6, G.x); for (let i = 0; i < 46; i++) { const a = rnd(-1, 1); world.spark(p.x + rnd(-.8, .8), p.y + rnd(.3, 1), p.z + rnd(-.4, .4), Math.sin(p.h + a) * (G.v + rnd(1, 9)), rnd(1, 6), -Math.cos(p.h + a) * (G.v + rnd(1, 9)), i % 3 ? 0xffb040 : 0x9fb0c0, rnd(.3, .9)); } }
    function scrape(sd) { const p = G.tr.at(G.s + 1.6, G.x + sd * .95); for (let i = 0; i < 2; i++) world.spark(p.x, p.y + .55, p.z, Math.sin(p.h) * G.v * .85 - Math.cos(p.h) * sd * rnd(1, 5), rnd(1, 4), -Math.cos(p.h) * G.v * .85 - Math.sin(p.h) * sd * rnd(1, 5), 0xffc050, rnd(.2, .5)); }

    function input(dt) {
      // with several players the keyboard belongs to one of them; alone it always works beside the phone
      const rem = multi ? G.pid !== 'kb' : opts.driver().remote, K = multi && rem ? {} : keys, l = K.ArrowLeft || K.KeyA, r = K.ArrowRight || K.KeyD, g = K.ArrowUp || K.KeyW, b = K.ArrowDown || K.KeyS, h = K.Space;
      if (K === keys) { const t = (r ? 1 : 0) - (l ? 1 : 0), rate = t ? 3.2 : 5; kx += clamp(t - kx, -rate * dt, rate * dt); } const key = K === keys && Math.abs(kx) > .01;
      const o = rem ? opts.remote(G.pid) : ctl.get(); let x = key ? kx : o.x, br = b || o.b ? 1 : 0, ga = g || o.g ? 1 : 0; if (!rem && set.auto && !br) ga = 1; if (br) ga = 0; return { x: clamp(+x || 0, -1, 1), g: ga, b: br, h: h ? 1 : 0 };
    }
    const power = () => !!opts.hack?.(multi ? G.pid : undefined);
    function step(dt) {
      W.t += dt; each(c => { if (!c.gone) move(dt); }); if (multi) bump(); traffic(dt); hazards(); each(c => { if (!c.gone) things(); }); loose(dt); each(c => { if (!c.gone) feel(dt); }); world.fx(dt);
      for (const c of P) { G = c; if (c.gone) continue; rules(!c.end && ph === 'run'); if (c.end) { c.end += dt; if (c.end > (c.title === 'Finished' ? 1.6 : 2.2)) { if (!multi) return finish(); c.gone = 1; c.title ||= 'Wrecked'; c.v = 0; hudDraw(); } } } G = P[0]; if (multi) judge(dt);
    }
    function move(dt) {
      const c = G, hk = c.hk = power();  if (hk) c.hacked = 1; const on = !c.end && ph === 'run', i = on ? input(dt) : { x: 0, g: 0, b: c.end ? .6 : 0, h: 0 }; c.t += dt; const k = c.tr.at(c.s).k; c.k = k;
      // longitudinal
      const tl = GEARS, top = hk ? 125 : c.top; if (c.v > tl[c.gear] && c.gear < 5) c.gear++; else if (c.gear && c.v < tl[c.gear - 1] - 3) c.gear--; const g0 = c.gear ? tl[c.gear - 1] * .55 : 0, want = 1000 + 5900 * clamp((c.v - g0) / (tl[c.gear] - g0), 0, 1) + (c.drift * 500); c.rpm += (want - c.rpm) * Math.min(1, dt * 9); c.load += ((i.g ? 1 : .12) - c.load) * Math.min(1, dt * 7);
      const slip = c.psi - c.chi, tow = mode === 'race' && P.some(p => p !== c && !p.gone && p.s - c.s > 4 && p.s - c.s < 38 && Math.abs(p.x - c.x) < 1.7) ? 1 : 0; // slipstream: quicker right behind another player
      let a = i.g * (hk ? 24 : 10.5 + tow * 3) * Math.max(0, 1 - Math.pow(c.v / (top + tow * 9), 1.7)) - (c.v > top ? 3 : 0) - .25 - c.v * c.v * .0006 - Math.abs(slip) * 9 - c.tr.at(c.s).sl * 9.8 * .5; if (!i.g) a -= .8; if (i.b) a -= 14.5 * i.b; if (i.h) a -= 5;
      const floor = mode === 'challenge' && on ? Math.min(34, 14 + c.lvl * 2) : 0; c.v = Math.max(0, c.v + a * dt); if (floor && c.v < floor && !i.b) c.v += (floor - c.v) * Math.min(1, dt * 1.2); c.topv = Math.max(c.topv, c.v);
      // steering, grip and drift
      c.st += (i.x - c.st) * Math.min(1, dt * 11); const kick = (i.h || i.b) && Math.abs(c.st) > .3 && c.v > 13; c.drift += ((kick ? 1 : 0) - c.drift) * Math.min(1, dt * (kick ? 5 : 1.6)); const grip = lerp(9.5, 1.7, c.drift), yaw = c.st * Math.min(c.v * .085, (hk ? 46 : 18) / Math.max(1, c.v)) * (1 + c.drift * .95), ds = c.v * Math.cos(c.chi) / Math.max(.4, 1 - c.x * k) * dt;
      const help = set.assist ? 1 : 0; c.psi += yaw * dt - k * ds * (1 - .55 * help); c.chi += (c.psi - c.chi) * Math.min(1, grip * dt) - k * ds * (1 - .55 * help); if (help && Math.abs(c.st) < .25 && c.v > 3) { const f = Math.min(1, dt * 1.5) * (1 - Math.abs(c.st) * 4); c.psi -= c.psi * f; c.chi -= c.chi * f; }
      c.psi = clamp(c.psi, -1.1, 1.1); if (Math.abs(c.psi - c.chi) > .75) c.chi = c.psi - Math.sign(c.psi - c.chi) * .75; c.s += ds; c.x += c.v * Math.sin(c.chi) * dt;
      // guard rails
      c.scrape = Math.max(0, c.scrape - dt * 5); if (Math.abs(c.x) > RAIL) { const sd = Math.sign(c.x), vn = Math.max(0, c.v * Math.sin(c.chi) * sd); c.x = RAIL * sd; if (vn > .2) { c.chi = -sd * Math.min(.12, vn / Math.max(8, c.v) * .4); c.psi = lerp(c.psi, c.chi, .7); if (!hk) c.v = Math.max(0, c.v - 1.2 - vn * .7); if (vn > 2.2) hurt(vn * 2.1, vn > 6); } if (!hk) c.v -= c.v * .35 * dt; if (c.v > 4) { if (!hk && mode !== 'free' && !timed()) c.dmg += dt * c.v * .16; c.scrape = 1; scrape(sd); c.shake = Math.max(c.shake, .16); } }
      c.now = { yaw, a, slip, i };
    }
    function feel(dt) {
      const c = G, { yaw, a, slip, i } = c.now; c.roll += (clamp(-(yaw * c.v) * .0022, -.045, .045) - c.roll) * Math.min(1, dt * 5); c.pit += (clamp(a * -.0016, -.02, .028) - c.pit) * Math.min(1, dt * 6); c.shake = Math.max(0, c.shake - dt * 1.9); c.flash = Math.max(0, c.flash - dt * 2.2);
      const sq = clamp(Math.abs(slip) * 2.6 - .18, 0, 1) * clamp(c.v / 12, 0, 1) + (i.b && c.v > 20 ? .22 : 0); c.sq = Math.min(1, sq); c.brk = i.b || i.h; if (sq > .3 && Math.random() < dt * 45) { const p = c.tr.at(c.s - 1.6, c.x + (Math.random() < .5 ? -.8 : .8)); world.puff(p.x, p.y + .4, p.z); }
      if (sq > .35 && Math.abs(slip) > .2) { c.dp = (c.dp || 0) + dt; if (c.dp > .8 && !c.dg) { c.dg = 1; if (!timed()) { bonus(100, 'Drift'); } else flash('Drift'); } } else { c.dp = 0; c.dg = 0; }
    }
    // players' cars against each other: side by side they push apart, nose to tail they swap speed
    function bump() {
      for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) { let a = P[i], b = P[j]; if (a.gone || b.gone) continue; if (a.s > b.s) [a, b] = [b, a];
        const ox = 1.86 - Math.abs(a.x - b.x), os = 4.5 - (b.s - a.s); if (ox <= 0 || os <= 0) continue; const fresh = !((a.bt || 0) > W.t), wa = a.hk && !b.hk ? 0 : b.hk && !a.hk ? 1 : .5, sd = Math.sign(b.x - a.x) || (a.i < b.i ? 1 : -1); let hit = 0;
        if (ox < os * .55 || Math.abs(a.v - b.v) < 1) { a.x -= sd * ox * wa; b.x += sd * ox * (1 - wa); const va = a.v * Math.sin(a.chi) * sd, vb = b.v * Math.sin(b.chi) * sd, c = Math.max(0, va - vb); hit = c * 1.2 + 1; const k = .035 + c * .012; if (wa) { a.chi = -sd * k * wa * 2; a.psi = lerp(a.psi, a.chi, .5); } if (wa < 1) { b.chi = sd * k * (1 - wa) * 2; b.psi = lerp(b.psi, b.chi, .5); } }
        else { const rel = a.v - b.v; a.s -= os * wa; b.s += os * (1 - wa); if (rel > 0) { a.v -= rel * .85 * wa * 1.2; b.v += rel * .85 * (1 - wa) * 1.2; hit = rel * .8; } }
        for (const c of [a, b]) c.x = clamp(c.x, -RAIL, RAIL); if (fresh && hit > .5) { a.bt = b.bt = W.t + .4; for (const c of [a, b]) { G = c; hurt(hit + 2, hit > 7); } G = P[0]; } }
    }
    // furthest along first; in a time trial the finishers come first, in the order they crossed the line
    const ranking = () => [...P].sort((a, b) => (a.fin || 99) - (b.fin || 99) || b.s - a.s);
    function judge(dt) {
      ranking().forEach((c, i) => c.place = i + 1); if (mode === 'free') { if (P.every(c => c.gone)) finishAll(); return; }
      for (const c of P) if (!c.gone && !c.end) { c.idle = c.v < 1 ? c.idle + dt : 0; if (c.idle > 25) { c.end = .01; c.title = 'Parked'; } }
      const live = P.filter(c => !c.gone), up = live.filter(c => !c.end); if (W.done && !W.limit) { W.limit = W.t + 30; }
      const settled = timed() ? W.limit && W.t > W.limit : up.length === 1 && live.length === 1 && P.every(c => c === up[0] || c.s < up[0].s - 5);
      if (!live.length || settled) { W.over += dt; if (W.over > 1.2) finishAll(); }
    }
    function traffic(dt) {
      const cars = W.cars, near = cars.filter(t => !t.opp), up = P.filter(p => !p.gone), lvl = Math.max(...P.map(p => p.lvl));
      for (const t of cars) {
        if (t.opp) { const c = P[t.own] || P[0]; t.s -= t.v * dt; if (t.s < c.s - 160) { t.s = c.s + rnd(620, 760); t.v = rnd(24, 34); } else if (t.s > c.s + 800) t.s = c.s + 700; if (t.s < 0) t.s = c.s + 640; continue; }
        let gap = 1e9, lv = 99; for (const o of near) if (o !== t && Math.abs(o.x - t.x) < 1.9 && o.s > t.s) { const g = o.s - t.s - (o.len + t.len) / 2; if (g < gap) { gap = g; lv = o.v; } } for (const c of up) if (Math.abs(c.x - t.x) < 1.8 && c.s > t.s) { const g = c.s - t.s - (4.5 + t.len) / 2; if (g < gap) { gap = g; lv = c.v; } }
        const shut = W.shut.find(z => z.l === t.l && z.a - t.s < 130 && t.s < z.b); let want = t.v0; if (gap < 9 + t.v * .85) want = Math.min(want, lv - (gap < 9 ? 5 : 1)); if (shut && shut.a - t.s < 45 && shut.a > t.s) want = Math.min(want, 9); if (t.hit > 0) { t.hit -= dt; want = 6; }
        const a = clamp((want - t.v) * 1.4, -11, 2.6); t.v = Math.max(0, t.v + a * dt); t.brake = a < -2;
        t.lc -= dt; if ((t.lc < 0 || shut) && t.hit <= 0 && Math.abs(t.x - LANES[t.l]) < .3) { t.lc = rnd(4, 11) / (mode === 'challenge' ? 1 + lvl * .12 : 1); const o = shuffle([-1, 1]).map(d => t.l + d).find(l => l >= 0 && l < 4 && !(t.kind === 3 && l < 1) && !W.shut.some(z => z.l === l && z.a - t.s < 170 && t.s < z.b) && !near.some(n => n !== t && Math.abs(n.x - LANES[l]) < 2 && Math.abs(n.s - t.s) < (n.len + t.len) / 2 + 9) && !up.some(c => Math.abs(c.x - LANES[l]) < 2.4 && (c.s - t.s > -t.len - 7 && c.s - t.s < 26 + Math.max(0, t.v - c.v) || t.s > c.s && t.s - c.s < 12 + Math.max(0, c.v - t.v) * 1.3))); if (o !== undefined && (shut || gap < 45 || Math.random() < .5)) t.l = o; }
        const dx = LANES[t.l] - t.x, m = clamp(dx, -1, 1) * 1.9 * Math.min(1, t.v / 10); t.x += (m + t.vx) * dt; t.vx *= Math.exp(-2.4 * dt); t.x = clamp(t.x, -8.2, 8.2); t.yaw += ((m + t.vx) / Math.max(8, t.v) - t.yaw) * Math.min(1, dt * 3) + (t.spin || 0) * dt; t.spin = (t.spin || 0) * Math.exp(-2 * dt);
        t.s += t.v * dt; t.D ||= []; t.N ||= [];
        for (const c of up) { G = c; const on = !c.end && ph === 'run', before = t.D[c.i], ds = t.D[c.i] = t.s - c.s, ox = (t.w + 1.86) / 2 - Math.abs(t.x - c.x), os = (t.len + 4.5) / 2 - Math.abs(ds);
        if (ox > 0 && os > 0) { const rel = c.v - t.v, sd = Math.sign(t.x - c.x) || 1, heavy = t.kind === 3 ? .25 : t.kind === 2 ? .6 : 1;
          if (c.hk) { if (!(t.cool > c.t)) { t.cool = c.t + .6; t.vx = sd * rnd(14, 24); t.v = c.v + rnd(8, 20); t.spin = rnd(3, 6) * sd; t.hit = 3; hurt(20, 1); c.bonus += 50; } }
          else if (ox < os * .55 || Math.abs(rel) < 1.5) { c.x -= sd * ox * .7; t.x += sd * ox * .3 * heavy; const vn = Math.abs(c.v * Math.sin(c.chi)); c.chi = -sd * .05; c.psi *= .3; t.vx += sd * (1.5 + vn) * heavy; if (!(t.cool > c.t)) { t.cool = c.t + .5; hurt(4 + vn * 1.6 + Math.abs(rel) * .2, vn > 3); } c.scrape = 1; scrape(sd); }
          else if (ds > 0) { t.s = c.s + (t.len + 4.5) / 2 + .05; if (rel > 0) { const f = heavy; t.v += rel * (.35 + .4 * f); c.v = Math.max(0, c.v - rel * (1.25 - .35 * f)); t.hit = 2.2; t.spin = rnd(-1, 1) * Math.min(1.2, rel / 18); t.vx += rnd(-2, 2); if (rel > 1.5) hurt(rel * 1.75 * (1.2 - .2 * f), rel > 6); } }
          else { t.s = c.s - (t.len + 4.5) / 2 - .05; const r = t.v - c.v; c.v += Math.max(0, r) * .4; t.v = Math.min(t.v, c.v * .9); if (r > 1.5) hurt(r * .7, 0); }
          t.N[c.i] = 1; }
        else if (before > 0 && ds <= 0 && on) { const g = Math.abs(t.x - c.x) - (t.w + 1.86) / 2, rel = c.v - t.v; if (g < 2.5) c.snd?.pass(clamp((t.x - c.x) / 4, -1, 1), clamp(rel / 26, 0, 1)); if (g < .85 && rel > 7 && !t.N[c.i]) bonus(50, 'Close call'); else if (rel > 2) c.bonus += 10; t.N[c.i] = 0; } }
        G = P[0];
      }
      W.cars = cars.filter(t => t.opp || P.some(c => { const d = t.s - c.s; return d > -170 && d < 720 && !(t.hit > 0 && t.v < 1 && d < -30); }));
      for (const c of up) { G = c; const n = density(), have = W.cars.filter(t => !t.opp && t.s - c.s > -170 && t.s - c.s < 720).length; if (have < n && Math.random() < dt * 3) spawn(c.v < 19 && Math.random() < .45 ? -140 : rnd(430, 620)); if (have > n && mode === 'free') { const j = W.cars.findIndex(t => !t.opp && P.every(p => t.s - p.s > 260 || t.s - p.s < -60)); if (j >= 0) W.cars.splice(j, 1); } } G = P[0];
    }
    function things() {
      const c = G; for (const o of c.obs) if (!o.hit && Math.abs(o.s - c.s) < 2.3 + o.hl && Math.abs(o.x - c.x) < .92 + o.hw) { o.hit = 1; const [d, m] = { cone: [2.4, .985], barrier: [24, .5], tyre: [8, .86], crate: [10, .8] }[o.t]; o.vs = c.v * rnd(.8, 1.15); o.vy = Math.min(7, 1.5 + c.v * .1) * rnd(.7, 1.2); o.vx = (o.x - c.x) * rnd(1, 4) + rnd(-1, 1); o.wx = rnd(-9, 9); o.wz = rnd(-9, 9); o.rx = o.rz = 0; if (!c.hk) c.v *= m; hurt(d * clamp(c.v / 26, .3, 1.4), o.t === 'barrier'); c.hits = (c.hits || 0) + 1; }
    }
    // knocked-over cones and crates keep tumbling; anything behind the last car is dropped
    function loose(dt) {
      for (const o of W.obs) if (o.hit) { o.y += o.vy * dt; o.vy -= 9.8 * dt; o.s += o.vs * dt; o.x += o.vx * dt; if (o.y > 0) { o.rx += o.wx * dt; o.rz += o.wz * dt; } else { o.y = 0; o.vy = Math.abs(o.vy) > 1.4 ? -o.vy * .35 : 0; const f = Math.exp(-2.6 * dt); o.vs *= f; o.vx *= f; } }
      const L = P.filter(p => !p.gone), tail = Math.min(...(L.length ? L : P).map(p => p.s)); W.obs = W.obs.filter(o => o.s > tail - 130); W.shut = W.shut.filter(z => z.b > tail - 170);
    }
    const bonus = (n, t) => { G.bonus += n * (mode === 'challenge' ? G.lvl : 1); if (mode !== 'free') flash(`${t} +${n * (mode === 'challenge' ? G.lvl : 1)}`); else flash(t); };
    function rules(on) {
      const c = G, d = c.s - 26; if (!c.end && c.dmg >= 100) hurt(0); c.d = d; if (mode === 'endless') { c.score = Math.round(d + c.bonus); c.top = Math.min(72, 58 + d / 700); }
      if (mode === 'challenge') { const l = 1 + Math.floor(d / 1000); c.pts = (c.pts || 0) + Math.max(0, d - (c.pd || 0)) * c.lvl; c.pd = d; c.score = Math.round(c.pts + c.bonus); c.top = Math.min(84, 50 + c.lvl * 4); if (l > c.lvl && on) { c.lvl = l; c.dmg = Math.max(0, c.dmg - 25); flash('Level ' + l, 1); c.snd?.beep(740, .3); if (set.time === 'auto' && P.every(p => p === c || p.lvl <= l)) { const t = ['day', 'sunset', 'night'][Math.floor((l - 1) / 2) % 3]; if (t !== world.th) { world.theme(t); pit.theme(); } } } }
      if (timed() && on) { const n = [.25, .5, .75, 1][c.cp]; if (c.s >= course.len * n) { const b = multi ? undefined : best.trial[course.id]?.splits?.[c.cp]; c.splits.push(c.t); c.cp++; snd?.beep(c.cp === 4 ? 1040 : 780, .3); if (c.cp === 4) { c.end = .01; c.title = 'Finished'; c.time = c.t; if (multi) { c.fin = ++W.done; flash(ord(c.fin), 1); } } else { const e = b === undefined ? '' : (c.t - b >= 0 ? '  +' : '  −') + Math.abs(c.t - b).toFixed(2); flash('Checkpoint ' + c.cp + e, b !== undefined && c.t < b); } } }
    }
    function finish() {
      const c = G, rows = [['Distance', dist(c.d)], ['Top speed', Math.round(spd(c.topv)) + ' ' + un()]]; let nw = false; c.title ||= 'Wrecked';
      if (timed()) { const o = best.trial[course.id]; nw = !c.hacked && (!o || c.time < o.t); if (nw) best.trial[course.id] = { t: c.time, splits: c.splits }; rows.unshift(['Time', mmss(c.time)], ['Best', best.trial[course.id] ? mmss(best.trial[course.id].t) : 'None yet']); c.title = course.name; c.sum = mmss(c.time) + (nw ? ', a new best' : ''); }
      else { const o = best[mode]; nw = !c.hacked && (!o || c.score > o.score); if (nw) best[mode] = { score: c.score, dist: Math.round(c.d), level: c.lvl }; rows.unshift(['Score', c.score.toLocaleString('en')], ['Best', best[mode] ? best[mode].score.toLocaleString('en') : 'None yet']); if (mode === 'challenge') rows.push(['Level reached', c.lvl]); c.sum = c.score.toLocaleString('en') + ' points' + (nw ? ', a new best' : ''); }
      store.set('ca-road-best', best); state('over'); if (nw) [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => snd?.beep(f, .22), i * 120)); const B = Drive.btn;
      Drive.panel(root, `<h2>${c.title}</h2>${nw ? '<p><b>New best!</b></p>' : ''}<table>${rows.map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`).join('')}</table><div class="row">${B('restart', 'Drive again')}${B('modes', 'Change mode', 1)}${opts.canNext() ? B('next', 'Next driver', 1) : ''}${B('exit', 'Exit', 1)}</div>`, cmd, 1);
    }
    function finishAll() {
      const L = ranking(), free = mode === 'free', B = Drive.btn; L.forEach((c, i) => { G = c; c.place = i + 1; const how = timed() ? c.time ? mmss(c.time) : 'Didn\u2019t finish' : dist(c.d || 0); c.res = how; c.rt = free ? 'Drive over' : i ? ord(i + 1) + ' place' : 'You win!'; c.rs = how; }); G = P[0];
      state('over'); if (!free) { opts.won?.(L[0].pid); [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => snd?.beep(f, .22), i * 120)); }
      Drive.panel(root, `<h2>${free ? 'Drive over' : esc(L[0].name) + ' wins'}</h2><table class="rank">${L.map((c, i) => `<tr><td><i style="background:${esc(c.col)}"></i>${ord(i + 1)}</td><td>${esc(c.name)}</td><td>${c.res}</td></tr>`).join('')}</table><div class="row">${B('restart', 'Race again')}${B('modes', 'Change mode', 1)}${opts.canNext() ? B('next', 'Swap players', 1) : ''}${B('exit', 'Exit', 1)}</div>`, cmd, 1); status(1);
    }
    function saveFree() { if (!multi && mode === 'free' && G && !G.hacked && (!best.free || G.topv > best.free.top)) { best.free = { top: G.topv }; store.set('ca-road-best', best); } }

    /* ----- drawing ----- */
    function hudBuild() { const v = q('.views'); v.innerHTML = ''; hud.classList.toggle('many', multi); if (!multi) return; const pc = (i, n) => n === 2 ? `left:${i * 50}%;width:50%;height:100%;top:0` : `left:${i % 2 * 50}%;top:${(i >> 1) * 50}%;width:50%;height:50%`;
      P.forEach((p, i) => { const e = p.el = document.createElement('div'); e.className = 'view'; e.style.cssText = pc(i, P.length); e.innerHTML = '<div class="flash"></div><div class="who"></div><div class="chips"></div><div class="cond"><i></i></div><div class="out" hidden></div>'; const w = e.querySelector('.who'); w.textContent = p.name; w.style.background = p.col; w.style.color = p.ink || '#fff'; v.append(e); });
      if (P.length === 3) { const e = document.createElement('div'); e.className = 'view board'; e.style.cssText = pc(3, 4); v.append(e); } }
    function board() { const e = q('.board'); if (!e) return; const t = ranking().map((c, i) => `<li><i style="background:${esc(c.col)}"></i><b>${ord(i + 1)}</b> ${esc(c.name)} <span>${dist(Math.max(0, c.d || 0))}</span></li>`).join(''); if (e.t !== t) { e.t = t; e.innerHTML = '<ol>' + t + '</ol>'; } }
    function chips() { const c = G; if (multi) { const s = [[un(), Math.round(spd(c.v))]]; if (mode !== 'free') s.push(['Place', ord(c.place || 1)]); s.push(timed() ? ['To finish', dist(Math.max(0, course.len - c.s))] : ['Distance', dist(Math.max(0, c.d || 0))]); if (timed()) s.push(['Time', mmss(c.time || (ph === 'count' ? 0 : c.t))]); if (mode === 'challenge') s.push(['Level', c.lvl]); return s; } const s = [[un(), Math.round(spd(c.v))], ['Distance', dist(Math.max(0, c.d || 0))]]; if (timed()) { const b = best.trial[course.id]; s.push(['Time', mmss(c.time || (ph === 'count' ? 0 : c.t))], ['Best', b ? mmss(b.t) : 'None yet']); s[1] = ['To finish', dist(Math.max(0, course.len - c.s))]; } else if (mode === 'free') s.push(['Top speed', Math.round(spd(c.topv))], ['Best', best.free ? Math.round(spd(best.free.top)) : 'None yet']); else { s.push(['Score', c.score.toLocaleString('en')], ['Best', best[mode] ? best[mode].score.toLocaleString('en') : 'None yet']); if (mode === 'challenge') s.push(['Level', c.lvl]); } return s; }
    function hudDraw() { const hq = s => G.el.querySelector(s), s = chips(), el = hq('.chips'); if (el.children.length !== s.length) el.innerHTML = s.map(() => '<div class="chip"><small></small><b></b></div>').join(''); s.forEach((r, i) => { const c = el.children[i]; if (c.firstChild.textContent !== r[0]) c.firstChild.textContent = r[0]; const t = String(r[1]); if (c.lastChild.textContent !== t) c.lastChild.textContent = t; }); if (multi) { const o = hq('.out'), l = G.gone && ph !== 'over'; o.hidden = !l; if (l) { const w = watch(G), t = (G.title || 'Out') + (w !== G ? '. Watching ' + w.name : ''); if (o.textContent !== t) o.textContent = t; } } const cd = hq('.cond'), h = clamp(100 - G.dmg, 0, 100); cd.hidden = mode === 'free' || timed(); cd.firstChild.style.width = h + '%'; cd.firstChild.style.background = h > 55 ? '#2fb457' : h > 28 ? '#ff8a1e' : '#f0443a'; }
    // a player who is out watches whoever is in front
    const watch = v => v.gone ? ranking().find(c => !c.gone) || v : v;
    function draw(dt) {
      world.stream(P.map(p => watch(p).s)); R.setScissorTest(multi); if (multi && P.length === 3) { const [x, y, a, b] = rect(3); R.setViewport(x, box2.h - y - b, a, b); R.setScissor(x, box2.h - y - b, a, b); R.clear(); }
      each(v => { const [x, y, a, b] = rect(v.i); R.setViewport(x, box2.h - y - b, a, b); R.setScissor(x, box2.h - y - b, a, b); pit.use(v.i); pit.size(a / b); world.cam.aspect = a / b; view(v, watch(v), dt); if (frame % 6 === 0) { G = v; hudDraw(); } }); if (multi && frame % 12 === 0) board();
    }
    // v: whose part of the screen; c: the car it follows (the same one, unless they are out)
    function view(v, c, dt) {
      G = c; const w = world, p = c.tr.at(c.s, c.x), cam = w.cam, sh = set.shake && !matchMedia('(prefers-reduced-motion:reduce)').matches ? 1 : 0, sf = c.v / 62, t = performance.now() / 1000, edge = Math.abs(c.x) > 7.5 && c.v > 4 ? 1 : 0, j = sh * (c.shake * .07 + edge * .006 + sf * sf * .0022 + .0004), nx = Math.sin(t * 61) * .6 + Math.sin(t * 97) * .4, ny = Math.sin(t * 71 + 2) * .6 + Math.sin(t * 113) * .4;
      const chase = v !== c || (multi ? v.view : set.view) === 'chase', mine = P.filter(k => !k.gone && (k !== c || chase) && Math.abs(k.s - c.s) < 700); if (multi) w.only(c.s); w.entities(multi ? c.cars.filter(k => k.s > c.s - 170 && k.s < c.s + 720) : c.cars, multi ? c.obs.filter(k => k.s > c.s - 130 && k.s < c.s + 660) : c.obs, c, mine);
      w.pcs.forEach((m, i) => { const k = P[i]; m.g.visible = !!k && mine.includes(k); if (!m.g.visible) return; const o = c.tr.at(k.s, k.x); m.g.position.set(o.x, o.y, o.z); m.g.rotation.set(Math.atan(o.sl), -(o.h + k.psi), 0); m.body.rotation.set(k.pit * 1.6, 0, k.roll * -1.1); m.body.position.y = 0; m.lights.material.color.setScalar(k.brk ? 2 : .9); }); const r = [Math.cos(p.h + c.psi), Math.sin(p.h + c.psi)]; const ex = -.33 + nx * j; cam.position.set(p.x + r[0] * ex, p.y + 1.17 + ny * j, p.z + r[1] * ex); cam.rotation.set(Math.atan(p.sl) + c.pit * sh - .045 - pit.tip + ny * j * .35, -(p.h + c.psi) - c.st * .035, c.roll * sh + nx * j * .3); cam.fov = pit.cam.fov + 13 * sf * sf; cam.updateProjectionMatrix();
      if (chase) {
        const o = v.cam ||= { yaw: c.psi, d: 6.3, x: c.x }, e = 1 - Math.exp(-dt * 6), tight = c.cars.some(k => !k.opp && k.s < c.s - 2 && k.s > c.s - 15 && Math.abs(k.x - c.x) < 2.2); o.yaw += (c.chi * .75 + c.psi * .1 - o.yaw) * e; o.d += ((tight ? 4.6 : 6 + sf * 1.1) - o.d) * (1 - Math.exp(-dt * 3)); o.x += (c.x - o.x) * (1 - Math.exp(-dt * 9));
        w.pcs[c.i].body.position.y = edge * ny * .012;
        const a = c.tr.at(c.s - o.d, clamp(o.x - Math.sin(o.yaw) * o.d, -9, 9)), f = c.tr.at(c.s + 9, o.x + Math.sin(o.yaw) * 4 + (c.st * .5)); cam.position.set(a.x + nx * j * 1.5, Math.max(a.y, p.y - .5) + (tight ? 2.7 : 2.15) + ny * j * 1.5, a.z); cam.lookAt(f.x, f.y + .75, f.z); cam.rotation.z += c.roll * .35 * sh; cam.fov = pit.cam.fov - 3 + 13 * sf * sf; cam.updateProjectionMatrix(); }
      w.sun.position.copy(cam.position).addScaledVector(w.dir, 90); w.sun.target.position.copy(cam.position); w.sun.target.position.x += Math.sin(p.h) * 30; w.sun.target.position.z -= Math.cos(p.h) * 30; w.sun.position.x += Math.sin(p.h) * 30; w.sun.position.z -= Math.cos(p.h) * 30; if (w.beam.visible) { w.beam.position.set(p.x + Math.sin(p.h + c.psi) * 2, p.y + .8, p.z - Math.cos(p.h + c.psi) * 2); const f = c.tr.at(c.s + 46, c.x * .5); w.beam.target.position.set(f.x, f.y - .5, f.z); }
      pit.wheel.rotation.z = -c.st * 1.75; const cc = pit.cam; cc.position.set(-c.st * .01 + nx * j * .3, ny * j * .4, 0); cc.rotation.set(-.06 - pit.tip, 0, -c.roll * .25 * sh);
      if (!chase) { pit.bon.color.set(multi ? c.col : 0xc92a1c); pit.cr.visible = c.crack > 0; pit.cr.material.opacity = c.crack; }
      if (!chase && (multi ? frame % P.length === c.i : frame % 2 === 0)) { const b = pit.rear; b.position.set(p.x - Math.sin(p.h + c.psi) * 1.6, p.y + 1.25, p.z + Math.cos(p.h + c.psi) * 1.6); b.rotation.set(-Math.atan(p.sl) - .02, -(p.h + c.psi) + Math.PI, 0); const m = R.shadowMap.autoUpdate; R.shadowMap.autoUpdate = false; R.setRenderTarget(pit.rt); R.clear(); R.render(w.scene, b); R.setRenderTarget(null); R.shadowMap.autoUpdate = m; }
      if (!chase && (multi ? (frame + c.i) % 4 === 0 : frame % 3 === 0)) pit.gauges({ sp: spd(c.v), mph: set.units === 'mph', rpm: c.rpm, gear: c.v < .5 ? 'N' : String(c.gear + 1), l1: 'Distance', l2: dist(Math.max(0, c.d || 0)), warn: c.dmg > 60 }); if (!chase && (multi ? (frame + c.i * 2) % 8 === 1 : frame % 6 === 1)) pit.map(c.tr, c, c.cars);
      R.clear(); R.render(w.scene, cam); if (!chase) { R.clearDepth(); R.render(pit.scene, cc); } v.el.querySelector('.flash').style.opacity = v.gone ? 0 : c.flash;
    }
    function loop(now) {
      if (closed) return; raf = requestAnimationFrame(loop); const ms = now - last; last = now; const dt = typeof onBeat === 'function' ? onBeat(Math.min(.1, ms / 1000 || 0))[0] : Math.min(.1, ms / 1000 || 0); frame++;
      if (ph === 'run' || ph === 'count') { const l = opts.lost(); if (l || document.hidden) { note = ''; pause(l === true ? 'The phone disconnected' : l ? l + '\u2019s phone disconnected' : ''); } }
      if (ph === 'count') { const a = Math.ceil(G.cnt - .6); G.cnt -= dt; const b = Math.ceil(G.cnt - .6), el = q('.count'); if (b !== a || !el.firstChild) { el.innerHTML = `<span>${b > 0 ? Math.min(3, b) : 'Go'}</span>`; if (b <= 3) snd?.beep(b > 0 ? 440 : 880, b > 0 ? .16 : .45); if (b <= 0) { state('run'); el.hidden = false; setTimeout(() => { if (ph === 'run') el.hidden = true; el.innerHTML = ''; }, 800); } } each(c => { c.rpm += ((input(dt).g ? 5200 : 1000) - c.rpm) * dt * 5; }); }
      if (ph === 'run') { const n = Math.max(1, Math.ceil(dt * 90 - .02)); for (let i = 0; i < n && ph === 'run'; i++) step(dt / n); } // whole steps for every picture, so the road never stutters
      for (let i = 0; i < snds.length; i++) { const snd = snds[i], G = P[i]; if (!G || G.gone) { snd.level(0); continue; } const live = ph === 'run' || ph === 'count'; snd.level(1 / Math.sqrt(P.length) * (live && !opts.muted() ? set.vol / 100 * .7 : ph === 'over' && !opts.muted() ? .12 : 0)); if (live) snd.drive(G.rpm, G.load, G.v, G.sq || 0, Math.abs(G.x) > 7.5 && G.v > 4 ? .8 : G.v / 260, G.scrape); else snd.drive(900, 0, 0, 0, 0, 0); }
      if (G && (ph !== 'menu' && ph !== 'pause' || frame % 4 === 0)) draw(dt); status();
      if (ph === 'run' && set.quality === 'auto' && pace.tick(ms, now)) { ratio = pace.q; size(); if (R.shadowMap.enabled && ratio < .72) world.sun.castShadow = false; }
    }
    function pause(why) { if (ph !== 'run' && ph !== 'count') return; back = ph; state('pause'); const p = Drive.panel(root, Drive.html.pause(), cmd, 1); if (why) { const e = document.createElement('p'); e.textContent = why; p.querySelector('h2').after(e); } }
    let back = 'run'; function resume() { if (ph !== 'pause') return; if (multi) for (const p of P) if (!p.gone && !p.end && !opts.here(p.pid)) { p.end = .01; p.title = 'Left the race'; } Drive.panel(root, ''); last = performance.now(); G.cnt = back === 'count' ? Math.max(G.cnt, 1.6) : 2.6; q('.count').innerHTML = ''; state('count'); }
    async function cmd(c, who) {
      if (closed) return; const k = String(c).split(':');
      if (c === 'exit') return api.close(true); if (ph === 'load') return;
      if (c === 'centre') { if (Drive.centre()) flash('Centre set', 1); return; } if (c === 'pause') return pause(); if (c === 'resume') return resume();
      if (c === 'restart') { if (G && ph !== 'menu') { saveFree(); begin(); } return; } if (c === 'modes') { saveFree(); return menu(); } if (c === 'next') { opts.next(); note = ''; return menu(); }
      if (c === 'split') { if (ph === 'menu') { opts.toggle?.(); menu(); } return; }
      if (c === 'view' && multi && ph !== 'menu') { const p = P.find(p => p.pid === (who || 'kb')); if (p) { views[p.pid] = p.view = p.view === 'chase' ? 'cockpit' : 'chase'; p.cam = null; G = p; flash(p.view === 'chase' ? 'Chase view' : 'Driver view'); G = P[0]; if (ph === 'pause') draw(0); } return; }
      if (c === 'view') { set.view = set.view === 'chase' ? 'cockpit' : 'chase'; Drive.save(); if (G) { G.cam = null; G.view = set.view; if (ph === 'pause') draw(0); } flash(set.view === 'chase' ? 'Chase view' : 'Driver view'); return status(1); }
      if (k[0] === 'courses') return void Drive.panel(root, Drive.html.courses({ best: bests(), race: k[1] === 'race' }), cmd);
      if (c === 'settings') { if (ph === 'run' || ph === 'count') pause(); const was = ph, qy = set.quality, tm = set.time; panelUp = true; Drive.settings(root, opts.touch && !opts.driver().remote ? 'solo' : 'pc', () => { panelUp = false; ctl.mode(); if (qy !== set.quality) { pace = Pacer(.5); ratio = 1; shadows(); size(); } if (tm !== set.time && set.time !== 'auto') { world.theme(set.time); pit.theme(); } if (was === 'pause') { ph = 'run'; pause(); } else menu(); }); return; }
      if (k[0] === 'start' && MODES.some(m => m.id === k[1])) { if (ph !== 'menu') return; const go = () => { mode = k[1]; if (k[2]) course = COURSES.find(x => x.id === k[2]) || course; begin(); }; if (opts.touch && !opts.driver().remote) { if (opts.phone) Drive.landscape(); const ok = await Drive.prepare(root); if (closed) return; ctl.mode(); if (!ok) return menu(); } go(); }
    }
    const shadows = () => { const on = set.quality === 'high' || set.quality === 'auto' && !opts.phone && P.length < 3; R.shadowMap.enabled = true; world.sun.castShadow = on; };
    const down = e => { if (/^(SELECT|INPUT)$/.test(e.target.tagName)) return; keys[e.code] = 1; if (/^Arrow|^Space$/.test(e.code) && (ph === 'run' || ph === 'count')) e.preventDefault(); if (e.repeat) return; if (e.code === 'KeyP' || e.code === 'Escape') ph === 'pause' && !panelUp ? resume() : pause(); if (e.code === 'KeyV' && !panelUp && ph !== 'load') cmd('view'); if (e.code === 'KeyR' && (ph === 'run' || ph === 'over' || ph === 'pause' && !panelUp)) cmd('restart'); }, up = e => { keys[e.code] = 0; }, blur = () => { for (const k in keys) keys[k] = 0; ctl.rest(); };
    addEventListener('keydown', down); addEventListener('keyup', up); addEventListener('blur', blur); addEventListener('resize', size);
    const api = {
      sim(n, f) { if (ph === 'count') state('run'); let i = 0; for (; i < n && ph === 'run'; i++) { f?.(G, i); step(1 / 90); } return i / 90; }, get info() { return R.info.render; }, best,
      cmd, root, refresh() { ctl.mode(); if (ph === 'menu' && !panelUp && !root.querySelector('.cal')) menu(); else if (ph !== 'load') state(ph); }, get phase() { return ph; }, get game() { return G; }, get players() { return P; },
      close(tell) { if (closed) return; closed = true; saveFree(); cancelAnimationFrame(raf); for (const s of snds) s.stop(); removeEventListener('keydown', down); removeEventListener('keyup', up); removeEventListener('blur', blur); removeEventListener('resize', size); if (document.fullscreenElement && opts.phone) document.exitFullscreen().catch(() => {}); try { world.pm.dispose(); R.dispose(); R.forceContextLoss(); } catch {} root.remove(); if (tell) opts.exit(); }
    };
    { let n = 0, t = 0; const el = q('.chips'); el.style.pointerEvents = 'auto'; el.onclick = () => { const w = performance.now(); n = w - t < 700 ? n + 1 : 1; t = w; if (n === 5) { n = 0; opts.secret?.(); } }; }
    state('load'); size(); Drive.panel(root, '<h2>Building the road…</h2><p>This takes a few seconds the first time.</p>', cmd, 1); status(1);
    setTimeout(() => { if (closed) return; try {
      R = new T.WebGLRenderer({ canvas: gl, antialias: !opts.phone || (devicePixelRatio || 1) < 2, powerPreference: 'high-performance' }); R.autoClear = false; R.debug.checkShaderErrors = false; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.05; R.shadowMap.type = T.PCFSoftShadowMap; world = new World(R, opts.phone); const s = world.sun.shadow; s.mapSize.set(2048, 2048); Object.assign(s.camera, { left: -75, right: 75, top: 75, bottom: -75, near: 1, far: 260 }); s.bias = -.0006; s.normalBias = .06; shadows(); pit = new Cockpit(world); size();
      gl.addEventListener('webglcontextlost', e => { e.preventDefault(); if (!closed) api.close(true); });
      mode = 'endless'; begin(); G.v = 30; pit.theme(); draw(0); G.v = 0; if (set.time === 'auto') for (const k of ['day']) { const o = world.th; world.theme(k); world.theme(o); } menu(); last = performance.now(); raf = requestAnimationFrame(loop);
    } catch (e) { console.error(e); if (!closed) { Drive.panel(root, `<h2>This device can’t show 3D</h2><p>Open road needs WebGL. Try Chrome or Safari with hardware acceleration switched on.</p><div class="row">${Drive.btn('exit', 'Back')}</div>`, cmd, 1); } } }, 60);
    return api;
  }
  return { open };
});
