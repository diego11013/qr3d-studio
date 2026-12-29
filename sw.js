/**
 * QR3D Studio - Service Worker (Network-First with Offline Cache Fallback)
 * Ensures desktop and mobile browsers always get the newest HTML/CSS immediately.
 */
const CACHE_NAME = 'qr3d-v3.4.0';
const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './guias/index.html',
  './sobre-nosotros.html',
  './contacto.html',
  './privacidad.html',
  './terminos.html',
  './css/styles.css?v=3.4.0',
  './js/i18n.js?v=3.4.0',
  './js/contrast-checker.js?v=3.4.0',
  './js/qr-core.js?v=3.4.0',
  './js/geometry-builder.js?v=3.4.0',
  './js/threemf-export.js?v=3.4.0',
  './js/stl-export.js?v=3.4.0',
  './js/viewer3d.js?v=3.4.0',
  './js/app.js?v=3.4.0',
  './manifest.json',
  './img/icon-192.svg',
  './img/icon-512.svg',
  './img/og-preview.png',
  './img/og-preview.svg'
];

self.addEventListener('install', event => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      return cache.addAll(ASSETS_TO_CACHE);
    })
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys => {
      return Promise.all(
        keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k))
      );
    }).then(() => self.clients.claim())
  );
});

// Network-First for HTML/CSS/JS, Cache Fallback if offline
self.addEventListener('fetch', event => {
  if (
    event.request.method !== 'GET' ||
    event.request.url.includes('google') ||
    event.request.url.includes('adsbygoogle') ||
    event.request.url.includes('amazon') ||
    event.request.url.includes('amzn.to')
  ) {
    return;
  }

  event.respondWith(
    fetch(event.request)
      .then(networkResponse => {
        if (networkResponse && networkResponse.status === 200) {
          const responseClone = networkResponse.clone();
          caches.open(CACHE_NAME).then(cache => {
            cache.put(event.request, responseClone);
          });
        }
        return networkResponse;
      })
      .catch(() => {
        return caches.match(event.request).then(cachedResponse => {
          if (cachedResponse) return cachedResponse;
          if (event.request.mode === 'navigate') {
            if (event.request.url.includes('/guias/')) {
              return caches.match('./guias/index.html').then(g => g || caches.match('./index.html'));
            }
            return caches.match('./index.html');
          }
        });
      })
  );
});
