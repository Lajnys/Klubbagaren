// Hämtar alltid det senaste när det finns nät, och spelar vidare på det sparade när det inte finns.
const C = 'klubbagaren';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.endsWith('version.json')) return;
  const sida = e.request.mode === 'navigate';
  e.respondWith((async () => {
    const c = await caches.open(C);
    if (!sida && u.search) { const f = await c.match(e.request); if (f) return f; }
    try { const r = await fetch(sida ? new Request(u.href, { cache: 'reload' }) : e.request); if (r.ok) { if (u.search && !sida) for (const k of await c.keys()) { const x = new URL(k.url); if (x.pathname === u.pathname && x.search !== u.search) await c.delete(k); } await c.put(sida ? './' : e.request, r.clone()); } return r; }
    catch (f) { const r = await c.match(sida ? './' : e.request); if (r) return r; throw f; }
  })());
});
