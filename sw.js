// Newest version when online, saved copy when offline or when the network is slow.
const CACHE = 'mili-4', FILES = ['./', 'index.html', 'style.css', 'app.js', 'logic.js', 'lexicon.js', 'fun.js', 'rubik.woff2', 'manifest.webmanifest', 'icon-192.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('mili-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE), old = await cache.match(e.request, { ignoreSearch: true });
    const net = fetch(e.request.url, { cache: 'no-cache' }).then(r => { if (r.ok) cache.put(e.request, r.clone()); return r; });
    if (!old) return net;
    net.catch(() => { });
    return Promise.race([net.then(r => r.ok ? r : old, () => old), new Promise(r => setTimeout(() => r(old), 3000))]);
  })());
});
