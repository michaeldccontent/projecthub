// Neuro-Box offline support. Pages are fetched fresh from the internet first (so updates show
// straight away); the saved copy is only used when you're offline.
const CACHE = 'neurobox-v3';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'BebasNeue-Regular.ttf', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).catch(() => {})); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const u = new URL(e.request.url);
  if (u.origin !== location.origin) return;  // live data (weather, Spotify) always from the network
  e.respondWith(fetch(e.request, { cache: 'no-store' }).then(res => {
    const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)).catch(() => {}); return res;
  }).catch(() => caches.match(e.request).then(hit => hit || caches.match('index.html'))));
});
