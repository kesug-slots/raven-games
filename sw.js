const CACHE_NAME = 'goldcoin-modular-2-0-2';
const APP_SHELL = [
  "./",
  "./index.html",
  "./css/base.css",
  "./css/components.css",
  "./css/responsive.css",
  "./css/privacy.css",
  "./css/scroll.css",
  "./privacy.html",
  "./css/privacy-page.css",
  "./js/privacy.js",
  "./manifest.webmanifest",
  "./assets/hamster.webp",
  "./icons/home.svg",
  "./icons/mine.svg",
  "./icons/friends.svg",
  "./icons/gift.svg",
  "./icons/user.svg",
  "./icons/bolt.svg",
  "./icons/coins.svg",
  "./icons/trend.svg",
  "./icons/battery.svg",
  "./icons/target.svg",
  "./icons/star.svg",
  "./icons/check.svg",
  "./icons/lock.svg",
  "./icons/download.svg",
  "./icons/settings.svg",
  "./icons/arrow.svg",
  "./icons/shield.svg",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-512.png",
  "./icons/apple-touch-icon.png",
  "./js/config.js",
  "./js/utils.js",
  "./js/state.js",
  "./js/platform.js",
  "./js/storage.js",
  "./js/progression.js",
  "./js/daily.js",
  "./js/feedback.js",
  "./js/economy.js",
  "./js/ui.js",
  "./js/app.js",
  "./js/bundle.js"
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys
        .filter(key => key.startsWith('goldcoin-') && key !== CACHE_NAME)
        .map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request).then(response => {
        if (response && response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
        }
        return response;
      }).catch(async () => (await caches.match(request)) || (await caches.match('./index.html')))
    );
    return;
  }

  event.respondWith(
    caches.match(request).then(cached => {
      if (cached) return cached;
      return fetch(request).then(response => {
        if (response && response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
        }
        return response;
      });
    })
  );
});
