// App code must come from the server: cached deployment errors must never
// prevent an installed PWA from starting. The manifest still enables install.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((key) => key.startsWith('workbox-precache-'))
      .map((key) => caches.delete(key)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  if (event.request.method === 'GET' && url.origin === self.location.origin &&
      (event.request.mode === 'navigate' ||
       /^\/(?:static\/react\/)?assets\/.*\.(?:js|css)$/.test(url.pathname))) {
    event.respondWith(fetch(event.request, { cache: 'no-store' }));
  }
});
