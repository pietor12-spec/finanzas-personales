/* Finanzas Personales — service worker: funciona sin conexión y se actualiza solo */
const CACHE = 'finanzas-3d-v1';
const CDN = ['fonts.googleapis.com','fonts.gstatic.com','cdnjs.cloudflare.com','cdn.jsdelivr.net'];
const ASSETS = ['./', './index.html', './manifest.webmanifest', '../logo5.svg',
  '../icon5-192.png', '../icon5-512.png', '../maskable5-192.png', '../maskable5-512.png',
  '../apple-touch-icon5.png', '../favicon5-32.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && k.startsWith('finanzas-3d-')).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
/* red primero (para recibir mejoras), caché si no hay conexión */
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || (u.origin !== location.origin && !CDN.includes(u.hostname))) return;
  if (u.pathname.includes('/nueva/img/')){ e.respondWith(caches.match(e.request).then(h => h || fetch(e.request).then(r => { if (r.ok){ const c2 = r.clone(); caches.open(CACHE).then(c => c.put(e.request, c2)); } return r; }))); return; }
  e.respondWith(
    fetch(e.request).then(r => {
      const copy = r.clone();
      caches.open(CACHE).then(c => c.put(e.request, copy));
      return r;
    }).catch(() => caches.match(e.request).then(r => r || (e.request.mode === 'navigate' ? caches.match('./index.html') : Response.error())))
  );
});
