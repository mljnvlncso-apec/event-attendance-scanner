'use strict';
const CACHE_NAME = 'apec-gala-scanner-shell-v15-10-2-responsive-camera-hotfix';
const CORE = ['./', './index.html', './manifest.webmanifest', './SCANNER_MOBILE_LAYOUT_V15_8.css', './SCANNER_MOBILE_LAYOUT_V15_8.js', './RESPONSIVE_UPGRADE_V15_10_2.css'];
const OPTIONAL = ['./event-poster.jpg'];
const QR_LIB = 'https://unpkg.com/html5-qrcode@2.3.8/html5-qrcode.min.js';
const QR_LIB_FALLBACK = 'https://cdn.jsdelivr.net/npm/html5-qrcode@2.3.8/html5-qrcode.min.js';

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    // Keep shell installation resilient: one missing optional poster must not
    // prevent the scanner itself from becoming available offline.
    for (const url of CORE) {
      try {
        const response = await fetch(url, {cache:'reload'});
        if (response.ok) await cache.put(url, response);
      } catch (e) { /* A later online launch can populate this asset. */ }
    }
    for (const url of OPTIONAL) {
      try {
        const response = await fetch(url, {cache:'reload'});
        if (response.ok) await cache.put(url, response);
      } catch (e) { /* Poster is decorative; scanner remains usable without it. */ }
    }
    for (const libraryUrl of [QR_LIB, QR_LIB_FALLBACK]) {
      try {
        const response = await fetch(libraryUrl, {mode:'cors', cache:'reload'});
        if (response.ok) await cache.put(libraryUrl, response);
      } catch (e) { /* Try the alternate CDN. */ }
    }
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter(n => n.startsWith('apec-gala-scanner-') && n !== CACHE_NAME).map(n => caches.delete(n)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET') return;
  if (url.origin === self.location.origin || event.request.url === QR_LIB || event.request.url === QR_LIB_FALLBACK) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      const cached = await cache.match(event.request, {ignoreSearch:true});
      if (cached) {
        if (url.origin === self.location.origin) {
          fetch(event.request).then(r => { if (r.ok) cache.put(event.request, r.clone()); }).catch(()=>{});
        }
        return cached;
      }
      try {
        const response = await fetch(event.request);
        if (response.ok) await cache.put(event.request, response.clone());
        return response;
      } catch (e) {
        return new Response('Scanner resource unavailable offline. Reconnect before continuing.', {status:503, headers:{'Content-Type':'text/plain'}});
      }
    })());
  }
});
