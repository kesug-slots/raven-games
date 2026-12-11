/* GoldCoin root-scoped worker 3.3.2. It deliberately ignores unrelated RAVEN Games pages. */
const CACHE_NAME = 'raven-goldcoin-root-3-3-2-studio-webgl-diagnostics';
const APP_SHELL = [
  "./kesug%20slots.html",
  "./index.html",
  "./studio/",
  "./studio/index.html",
  "./studio/css/studio.css",
  "./studio/js/editor.js",
  "./goldcoin/studio/game-bridge.js",
  "./goldcoin/studio/game-overrides.js",
  "./goldcoin/src/studio/hamster-3d-runtime.js",
  "./manifest.webmanifest",
  "./goldcoin/privacy.html",
  "./goldcoin/assets/audio/sfx/boost.wav",
  "./goldcoin/assets/audio/sfx/button.wav",
  "./goldcoin/assets/audio/sfx/buy.wav",
  "./goldcoin/assets/audio/sfx/reward.wav",
  "./goldcoin/assets/audio/sfx/tap.wav",
  "./goldcoin/assets/fonts/font-packs.css",
  "./goldcoin/assets/fonts/packs/display/InterDisplay-Medium.otf",
  "./goldcoin/assets/fonts/packs/numeric/DejaVuSansMono.ttf",
  "./goldcoin/assets/fonts/packs/system/Inter-Bold.otf",
  "./goldcoin/assets/fonts/packs/system/Inter-Medium.otf",
  "./goldcoin/assets/fonts/packs/system/Inter-Regular.otf",
  "./goldcoin/assets/hamster.webp",
  "./goldcoin/css/animations/accessibility.css",
  "./goldcoin/css/animations/entrance/cards.css",
  "./goldcoin/css/animations/entrance/pages.css",
  "./goldcoin/css/animations/feedback/toasts.css",
  "./goldcoin/css/animations/interactions/buttons.css",
  "./goldcoin/css/animations/navigation/floating-nav.css",
  "./goldcoin/css/animations/seasonal/ambient.css",
  "./goldcoin/css/base.css",
  "./goldcoin/css/base/tokens.css",
  "./goldcoin/css/components.css",
  "./goldcoin/css/components/AvatarButton/AvatarButton.css",
  "./goldcoin/css/components/BalancePanel/BalancePanel.css",
  "./goldcoin/css/components/BoostButton/BoostButton.css",
  "./goldcoin/css/components/BottomNavigation/BottomNavigation.css",
  "./goldcoin/css/components/DailyRewardCard/DailyRewardCard.css",
  "./goldcoin/css/components/FriendsButton/FriendsButton.css",
  "./goldcoin/css/components/Header/Header.css",
  "./goldcoin/css/components/LevelPanel/LevelPanel.css",
  "./goldcoin/css/components/NavigationItem/NavigationItem.css",
  "./goldcoin/css/components/NewsPanel/NewsPanel.css",
  "./goldcoin/css/components/ProfileCard/ProfileCard.css",
  "./goldcoin/css/components/StatCard/StatCard.css",
  "./goldcoin/css/components/TapButton/TapButton.css",
  "./goldcoin/css/components/TapTarget/TapTarget.css",
  "./goldcoin/css/components/Toast/Toast.css",
  "./goldcoin/css/components/UpgradeCard/UpgradeCard.css",
  "./goldcoin/css/interface-motion.css",
  "./goldcoin/css/keybinds.css",
  "./goldcoin/css/layout/safe-area.css",
  "./goldcoin/css/navigation-clean.css",
  "./goldcoin/css/navigation-final.css",
  "./goldcoin/css/navigation-redesign.css",
  "./goldcoin/css/navigation-surface.css",
  "./goldcoin/css/news-updates.css",
  "./goldcoin/css/privacy-page.css",
  "./goldcoin/css/privacy.css",
  "./goldcoin/css/pwa-install.css",
  "./goldcoin/css/responsive.css",
  "./goldcoin/css/scroll.css",
  "./goldcoin/css/tap-area-upsize.css",
  "./goldcoin/css/tap-performance.css",
  "./goldcoin/css/hamster-stable.css",
  "./goldcoin/css/studio-runtime.css",
  "./goldcoin/css/themes/autumn.css",
  "./goldcoin/css/themes/seasonal-complete.css",
  "./goldcoin/css/themes/seasons.css",
  "./goldcoin/css/themes/spring.css",
  "./goldcoin/css/themes/summer.css",
  "./goldcoin/css/themes/winter.css",
  "./goldcoin/css/visual-polish.css",
  "./goldcoin/icons/apple-touch-icon.png",
  "./goldcoin/icons/arrow.svg",
  "./goldcoin/icons/battery.svg",
  "./goldcoin/icons/bolt.svg",
  "./goldcoin/icons/check.svg",
  "./goldcoin/icons/coins.svg",
  "./goldcoin/icons/download.svg",
  "./goldcoin/icons/friends.svg",
  "./goldcoin/icons/gift.svg",
  "./goldcoin/icons/hand.svg",
  "./goldcoin/icons/home.svg",
  "./goldcoin/icons/icon-192.png",
  "./goldcoin/icons/icon-512.png",
  "./goldcoin/icons/icon-maskable-512.png",
  "./goldcoin/icons/image.svg",
  "./goldcoin/icons/lock.svg",
  "./goldcoin/icons/mine.svg",
  "./goldcoin/icons/news.svg",
  "./goldcoin/icons/settings.svg",
  "./goldcoin/icons/shield.svg",
  "./goldcoin/icons/star.svg",
  "./goldcoin/icons/target.svg",
  "./goldcoin/icons/trend.svg",
  "./goldcoin/icons/user.svg",
  "./goldcoin/js/app.js",
  "./goldcoin/js/audio-manager.js",
  "./goldcoin/js/bundle.js",
  "./goldcoin/js/config.js",
  "./goldcoin/js/daily.js",
  "./goldcoin/js/economy.js",
  "./goldcoin/js/feedback.js",
  "./goldcoin/js/game/energy-rules.js",
  "./goldcoin/js/platform.js",
  "./goldcoin/js/privacy.js",
  "./goldcoin/js/progression.js",
  "./goldcoin/js/pwa-install.js",
  "./goldcoin/js/season-manager.js",
  "./goldcoin/js/state.js",
  "./goldcoin/js/storage.js",
  "./goldcoin/js/ui.js",
  "./goldcoin/js/utils.js",
  "./goldcoin/src/database/database.js",
  "./goldcoin/src/runtime/analytics/session-metrics.js",
  "./goldcoin/src/runtime/api/game-api.js",
  "./goldcoin/src/runtime/core/event-bus.js",
  "./goldcoin/src/runtime/core/module-registry.js",
  "./goldcoin/src/runtime/economy/ledger.js",
  "./goldcoin/src/runtime/economy/reward-policy.js",
  "./goldcoin/src/runtime/performance/frame-batcher.js",
  "./goldcoin/src/runtime/persistence/import-migrations.js",
  "./goldcoin/src/runtime/platform/device-capabilities.js",
  "./goldcoin/src/runtime/platform/pwa-controller.js",
  "./goldcoin/src/runtime/platform/telegram-bridge.js",
  "./goldcoin/src/runtime/security/anti-cheat.js",
  "./goldcoin/src/runtime/security/audit-log.js",
  "./goldcoin/src/runtime/security/input-guard.js",
  "./goldcoin/src/runtime/security/save-validator.js",
  "./goldcoin/src/ui/components/AvatarButton/AvatarButton.css",
  "./goldcoin/src/ui/components/AvatarButton/AvatarButton.js",
  "./goldcoin/src/ui/components/BalancePanel/BalancePanel.css",
  "./goldcoin/src/ui/components/BalancePanel/BalancePanel.js",
  "./goldcoin/src/ui/components/BoostButton/BoostButton.css",
  "./goldcoin/src/ui/components/BoostButton/BoostButton.js",
  "./goldcoin/src/ui/components/BottomNavigation/BottomNavigation.css",
  "./goldcoin/src/ui/components/BottomNavigation/BottomNavigation.js",
  "./goldcoin/src/ui/components/DailyRewardCard/DailyRewardCard.css",
  "./goldcoin/src/ui/components/DailyRewardCard/DailyRewardCard.js",
  "./goldcoin/src/ui/components/FriendsButton/FriendsButton.css",
  "./goldcoin/src/ui/components/FriendsButton/FriendsButton.js",
  "./goldcoin/src/ui/components/Header/Header.css",
  "./goldcoin/src/ui/components/Header/Header.js",
  "./goldcoin/src/ui/components/LevelPanel/LevelPanel.css",
  "./goldcoin/src/ui/components/LevelPanel/LevelPanel.js",
  "./goldcoin/src/ui/components/NavigationItem/NavigationItem.css",
  "./goldcoin/src/ui/components/NavigationItem/NavigationItem.js",
  "./goldcoin/src/ui/components/NewsPanel/NewsPanel.css",
  "./goldcoin/src/ui/components/NewsPanel/NewsPanel.js",
  "./goldcoin/src/ui/components/ProfileCard/ProfileCard.css",
  "./goldcoin/src/ui/components/ProfileCard/ProfileCard.js",
  "./goldcoin/src/ui/components/StatCard/StatCard.css",
  "./goldcoin/src/ui/components/StatCard/StatCard.js",
  "./goldcoin/src/ui/components/TapButton/TapButton.css",
  "./goldcoin/src/ui/components/TapButton/TapButton.js",
  "./goldcoin/src/ui/components/TapTarget/TapTarget.css",
  "./goldcoin/src/ui/components/TapTarget/TapTarget.js",
  "./goldcoin/src/ui/components/Toast/Toast.css",
  "./goldcoin/src/ui/components/Toast/Toast.js",
  "./goldcoin/src/ui/components/UpgradeCard/UpgradeCard.css",
  "./goldcoin/src/ui/components/UpgradeCard/UpgradeCard.js",
  "./goldcoin/src/ui/components/registry.js",
  "./goldcoin/src/ui/layout/grid.css",
  "./goldcoin/src/ui/shell/shell.css",
  "./goldcoin/src/animation/engine-loader.js",
  "./goldcoin/src/animation/interaction-animations.js",
  "./goldcoin/vendor/animation/libraries.json",
  "./goldcoin/docs/ANIMATION-STACK.md"
];
const ROOT_PATH = new URL('./', self.registration.scope).pathname;
const GAME_PATH = ROOT_PATH + 'goldcoin/';
const LEGACY_ENTRY = ROOT_PATH + 'kesug%20slots.html';

function isGoldCoinRequest(url) {
  return url.pathname === LEGACY_ENTRY || url.pathname === ROOT_PATH + 'manifest.webmanifest' ||
    url.pathname.startsWith(GAME_PATH) || url.pathname.startsWith(ROOT_PATH + 'studio/');
}

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await cache.addAll(APP_SHELL);
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter((name) => (name.startsWith('raven-goldcoin-pwa-') || name.startsWith('raven-goldcoin-root-')) && name !== CACHE_NAME && name !== CACHE_NAME + '-animation-cdn').map((name) => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) {
    const allowedAnimationCDNs = new Set(['https://cdn.jsdelivr.net', 'https://cdnjs.cloudflare.com', 'https://esm.sh']);
    if (allowedAnimationCDNs.has(url.origin) && request.method === 'GET') {
      event.respondWith((async () => {
        const cache = await caches.open(CACHE_NAME + '-animation-cdn');
        const cached = await cache.match(request);
        if (cached) {
          fetch(request).then(response => { if (response && (response.ok || response.type === 'opaque')) cache.put(request, response.clone()); }).catch(() => {});
          return cached;
        }
        try {
          const response = await fetch(request);
          if (response && (response.ok || response.type === 'opaque')) cache.put(request, response.clone());
          return response;
        } catch (_) { return new Response('', { status: 504, statusText: 'Optional animation engine is not cached yet' }); }
      })());
    }
    return;
  }
  if (!isGoldCoinRequest(url)) return;
  if (request.mode === 'navigate') {
    event.respondWith((async () => {
      try {
        const response = await fetch(request);
        if (response && response.ok) { const cache = await caches.open(CACHE_NAME); cache.put(request, response.clone()); }
        return response;
      } catch (_) {
        const cache = await caches.open(CACHE_NAME);
        const fallback = await cache.match('./kesug%20slots.html');
        return (await cache.match(request)) || fallback || Response.error();
      }
    })());
    return;
  }
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const cached = await cache.match(request);
    if (cached) return cached;
    try {
      const response = await fetch(request);
      if (response && response.ok) cache.put(request, response.clone());
      return response;
    } catch (_) { return new Response('', { status: 504, statusText: 'GoldCoin offline resource unavailable' }); }
  })());
});
