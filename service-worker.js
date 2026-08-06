const CACHE = 'anemia-assist-v1.1.0';
const ASSETS = [
  './', './index.html', './404.html', './manifest.webmanifest',
  './assets/css/styles.css', './assets/js/app.js', './assets/js/model.js',
  './assets/js/clinical.js', './assets/js/report.js', './assets/icons/icon.svg',
  './model/model.json'
];
self.addEventListener('install', (event) => event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting())));
self.addEventListener('activate', (event) => event.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(caches.match(event.request).then((cached) => cached || fetch(event.request).then((response) => {
    const copy = response.clone(); caches.open(CACHE).then((cache) => cache.put(event.request, copy)); return response;
  }).catch(() => caches.match('./index.html'))));
});
