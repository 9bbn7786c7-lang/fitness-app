// Fit Journey service worker: app werkt ook zonder (goed) internet in de gym.
const C = 'fitjourney-v4';
// Bij installatie: de pagina én alle bestanden waar ze naar verwijst (JS/CSS met hash in de naam) bewaren.
async function precache() {
  const c = await caches.open(C);
  const res = await fetch('/', { cache: 'no-store' });
  const html = await res.clone().text();
  await c.put('/', res);
  const urls = [...html.matchAll(/(?:src|href)="\.?(\/[^"]+)"/g)].map(m => m[1]);
  await c.addAll([...new Set(['/manifest.webmanifest', '/icons/icon-192.png', ...urls])]);
}
self.addEventListener('install', e => { e.waitUntil(precache()); self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET') return;
  if (u.pathname.startsWith('/media/')) return; // grote mediabestanden nooit via de cache
  if (r.mode === 'navigate') {
    e.respondWith(fetch(r).then(res => { const cp = res.clone(); caches.open(C).then(c => c.put('/', cp)); return res; })
      .catch(() => caches.match('/')));
    return;
  }
  const own = u.origin === location.origin;
  const fonts = u.hostname === 'fonts.googleapis.com' || u.hostname === 'fonts.gstatic.com';
  if (!own && !fonts) return; // Supabase-verkeer nooit cachen
  e.respondWith(caches.match(r).then(hit => {
    const net = fetch(r).then(res => {
      if (res.ok || res.type === 'opaque') { const cp = res.clone(); caches.open(C).then(c => c.put(r, cp)); }
      return res;
    }).catch(() => hit);
    return hit || net;
  }));
});
