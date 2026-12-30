// Makes Martel's Arcade work as an installed app: always the newest files when online, the saved copy when not.
const CACHE = 'couch-arcade-21';
const CORE = ['./', 'net.js', 'peerjs.min.js', 'qrcode.js', 'drive.js', 'party.js', 'arena.js', 'quack.js', 'quackpad.js', 'sfx.js', 'tunes.js', 'bang.js', 'pixel.js', 'buzz.js', 'aim.js', 'blaster.js', 'tennis.js', 'bonk.js', 'racket.js', 'drive.css', 'road.js', 'three.min.js', 'road.jpg', 'turbo.jpg', 'planes.jpg', 'bang.jpg', 'tennis.jpg', 'bonk.jpg', 'quack.jpg', 'icon.png', 'icon-192.png', 'manifest.webmanifest'];
const FONTS = ['https://fonts.googleapis.com', 'https://fonts.gstatic.com'];
const bare = u => u.origin + u.pathname.replace(/index\.html$/, '');

self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => Promise.all(CORE.map(f => c.add(new Request(f, { cache: 'reload' })))))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('couch-arcade-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));

self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET') return;
  if (FONTS.includes(u.origin)) return e.respondWith(caches.open(CACHE).then(async c => { const hit = await c.match(e.request); if (hit) return hit; const r = await fetch(e.request); if (r.ok || r.type === 'opaque') c.put(e.request, r.clone()); return r; }));
  if (u.origin !== location.origin || !u.href.startsWith(self.registration.scope)) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE), key = bare(u);
    const net = fetch(u.href, { cache: 'no-cache' }).then(r => { if (r.ok) e.waitUntil(c.put(key, r.clone())); return r; });
    net.catch(() => {});
    try { return await Promise.race([net, new Promise((_, no) => setTimeout(no, 5000))]); } // slow or no internet: use the saved copy
    catch { return await c.match(key) || net; }
  })());
});
