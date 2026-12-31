// Makes Martel's Arcade quick on a weak connection, and lets it open without any. Every file is downloaded once and kept: its address
// has a number (arena.js?v=8) that goes up when the file changes, so a kept copy is right for as long as the page asks for it.
// The page itself is asked for anew each time. If the answer takes too long, the kept copy opens.
const CACHE = 'couch-arcade-files', PAGE = './', NEXT = './?next', numbered = u => u.searchParams.has('v');

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('couch-arcade-') && k !== CACHE) await caches.delete(k); // from versions before 2.8
  await self.clients.claim();
})()));

self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || !u.href.startsWith(self.registration.scope)) return;
  e.respondWith(e.request.mode === 'navigate' ? page(e, u) : file(e, u));
});
self.addEventListener('message', e => { if (e.data?.have) e.waitUntil(keep(e.data).catch(() => {})); });

async function page(e, u) {
  const c = await caches.open(CACHE), kept = await c.match(PAGE), asked = u.searchParams.get('u'); // ?u: the page knows that there is a newer version, so that is worth waiting for
  if (asked?.startsWith('sw')) { const n = await c.match(NEXT); if (n) return n; } // it knows from below, so the new version is here already
  // The whole page has to arrive, not only its beginning
  const net = fetch(u.href, { cache: 'no-cache' }).then(async r => { if (!r.ok) throw Error(r.status); await c.put(NEXT, r.clone()); return r; });
  if (!kept) return net;
  const old = asked && await c.match(NEXT) || kept, text = old.clone().text(); let late = false;
  const slow = new Promise(ok => setTimeout(ok, asked ? 12000 : 1500)).then(() => { late = true; return old; });
  e.waitUntil(net.then(async () => { // it came too late, and it is a newer version: the open page may want to know
    if (late && await (await c.match(NEXT)).text() !== await text) (await self.clients.get(e.resultingClientId))?.postMessage({ newer: 1 });
  }).catch(() => {}));
  return Promise.race([net.catch(() => old), slow]);
}

async function file(e, u) {
  const c = await caches.open(CACHE), hit = await c.match(u.href, { ignoreVary: true }); if (hit && numbered(u)) return hit;
  try { const r = await fetch(e.request); if (r.status === 200) e.waitUntil(c.put(u.href, r.clone())); return r; } catch (x) { if (hit) return hit; throw x; }
}

// The page reports the files it has loaded. Those that came before this script was here are taken from the browser's own store, so nothing is downloaded twice.
// all: it has everything now, so from here on this version opens without internet, and the older files go.
async function keep({ v, have, all }) {
  const c = await caches.open(CACHE), mine = have.map(h => new URL(h)).filter(u => u.href.startsWith(self.registration.scope) && numbered(u));
  for (const u of mine) if (!await c.match(u.href, { ignoreVary: true })) { const r = await fetch(u.href); if (r.status !== 200) return; await c.put(u.href, r); }
  if (!all && await c.match(PAGE)) return;
  const n = await c.match(NEXT) || await fetch(PAGE); if (!n.ok || !(await n.clone().text()).includes('VER=' + v + ',')) return; await c.put(PAGE, n); await c.delete(NEXT);
  if (all) for (const q of await c.keys()) { const u = new URL(q.url); if (numbered(u) && mine.some(m => m.pathname === u.pathname && m.href !== u.href)) await c.delete(q); }
}
