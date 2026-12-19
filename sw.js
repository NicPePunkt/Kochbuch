/* Mein Kochbuch – Service Worker
   Holt immer zuerst die neueste Version aus dem Netz und nimmt nur ohne Internet die gespeicherte. */
const CACHE = 'kochbuch-2026-12-19-gruen';
const DATEIEN = ['./', 'index.html', 'app.js', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(DATEIEN)).catch(() => {}));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    fetch(req).then(antwort => {
      const kopie = antwort.clone();
      caches.open(CACHE).then(c => c.put(req, kopie)).catch(() => {});
      return antwort;
    }).catch(() => caches.match(req).then(t => t || caches.match('index.html')))
  );
});
