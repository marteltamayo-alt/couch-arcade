// Laro has moved: this helper only clears up after the old one
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('couch-arcade-'))await caches.delete(k);await self.registration.unregister()})()));
