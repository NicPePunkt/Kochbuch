// Sorgt dafür, dass die App auch ohne Internet startet.
const VERSION = 'kochbuch-v1';
const DATEIEN = ['./', 'index.html', 'app.js', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(DATEIEN)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== VERSION).map(x => caches.delete(x)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  // Erst aus dem Netz (damit Updates ankommen), sonst aus dem Zwischenspeicher
  e.respondWith(
    fetch(e.request).then(antw => {
      const kopie = antw.clone();
      caches.open(VERSION).then(c => c.put(e.request, kopie));
      return antw;
    }).catch(() => caches.match(e.request).then(t => t || caches.match('index.html')))
  );
});
