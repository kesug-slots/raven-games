const SHELL_CACHE = 'kesug-shell-v1';
const IMAGE_CACHE = 'kesug-fluent-image-cache-v1';
const SHELL_FILES = [
  './index.html',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png'
];

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(SHELL_CACHE);
    await cache.addAll(SHELL_FILES);
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith('kesug-') && ![SHELL_CACHE, IMAGE_CACHE].includes(key)).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);

  // Cache the app shell for reliable offline launch.
  if (url.origin === self.location.origin) {
    if (request.mode === 'navigate') {
      event.respondWith((async () => {
        try {
          const response = await fetch(request);
          const cache = await caches.open(SHELL_CACHE);
          if (response.ok) cache.put('./index.html', response.clone()).catch(() => {});
          return response;
        } catch (_) {
          return (await caches.match('./index.html')) || new Response('Kesug Slots временно недоступен офлайн. Открой приложение с подключением к интернету хотя бы один раз.', {status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}});
        }
      })());
      return;
    }
    if (SHELL_FILES.some(file => new URL(file, self.registration.scope).href === request.url)) {
      event.respondWith((async () => (await caches.match(request)) || fetch(request))());
    }
    return;
  }

  // Fluent 3D emoji images are cached after first view; unavailable assets fall back to in-app SVGs.
  if (request.destination === 'image' && (url.hostname === 'raw.githubusercontent.com' || url.hostname.endsWith('.githubusercontent.com'))) {
    event.respondWith((async () => {
      const cache = await caches.open(IMAGE_CACHE);
      const cached = await cache.match(request);
      if (cached) return cached;
      try {
        const response = await fetch(request);
        if (response && (response.ok || response.type === 'opaque')) cache.put(request, response.clone()).catch(() => {});
        return response;
      } catch (_) {
        return new Response('', {status:504, statusText:'Image unavailable offline'});
      }
    })());
  }
});
