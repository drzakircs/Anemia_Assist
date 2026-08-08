const CACHE_VERSION = 'anemia-assist-v1.2.0';
const PRECACHE_PATHS = [
  './',
  './index.html',
  './404.html',
  './health.html',
  './manifest.webmanifest',
  './assets/css/styles.css',
  './assets/js/app.js',
  './assets/js/model.js',
  './assets/js/clinical.js',
  './assets/js/report.js',
  './assets/js/health.js',
  './assets/icons/icon.svg',
  './model/model.json'
];

const absoluteUrl = (relativePath) => new URL(relativePath, self.registration.scope).href;

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_VERSION)
      .then((cache) => cache.addAll(PRECACHE_PATHS.map(absoluteUrl)))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE_VERSION).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

async function networkFirst(request, fallbackRelativePath = null) {
  const cache = await caches.open(CACHE_VERSION);
  try {
    const response = await fetch(request, { cache: 'no-store' });
    if (response && response.ok) await cache.put(request, response.clone());
    return response;
  } catch (error) {
    const cached = await cache.match(request);
    if (cached) return cached;
    if (fallbackRelativePath) {
      const fallback = await cache.match(absoluteUrl(fallbackRelativePath));
      if (fallback) return fallback;
    }
    throw error;
  }
}

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  const scopeUrl = new URL(self.registration.scope);
  if (url.origin !== scopeUrl.origin) return;

  // Always prefer the newest HTML, JS, CSS, model and manifest after a deployment.
  const isNavigation = request.mode === 'navigate';
  const updateSensitive = /\.(?:html|js|css|json|webmanifest)$/.test(url.pathname);
  if (isNavigation || updateSensitive) {
    event.respondWith(networkFirst(request, isNavigation ? './index.html' : null));
    return;
  }

  // Static visual assets can be cache-first.
  event.respondWith(
    caches.match(request).then((cached) => cached || fetch(request).then(async (response) => {
      if (response && response.ok) {
        const cache = await caches.open(CACHE_VERSION);
        await cache.put(request, response.clone());
      }
      return response;
    }))
  );
});
