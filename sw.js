const CACHE_NAME = 'goldcoin-3-1-0';
const APP_SHELL = [
  './index.html',
  './privacy.html',
  './manifest.webmanifest',
  './js/pwa-install.js',
  './css/pwa-install.css',
  './css/animations/README.md',
  './css/animations/accessibility.css',
  './css/animations/entrance/cards.css',
  './css/animations/entrance/pages.css',
  './css/animations/feedback/toasts.css',
  './css/animations/interactions/buttons.css',
  './css/animations/navigation/floating-nav.css',
  './css/animations/seasonal/ambient.css',
  './css/base/tokens.css',
  './css/base.css',
  './css/components/AvatarButton/AvatarButton.css',
  './css/components/BalancePanel/BalancePanel.css',
  './css/components/BoostButton/BoostButton.css',
  './css/components/BottomNavigation/BottomNavigation.css',
  './css/components/DailyRewardCard/DailyRewardCard.css',
  './css/components/FriendsButton/FriendsButton.css',
  './css/components/Header/Header.css',
  './css/components/LevelPanel/LevelPanel.css',
  './css/components/NavigationItem/NavigationItem.css',
  './css/components/NewsPanel/NewsPanel.css',
  './css/components/ProfileCard/ProfileCard.css',
  './css/components/README.md',
  './css/components/StatCard/StatCard.css',
  './css/components/TapButton/TapButton.css',
  './css/components/TapTarget/TapTarget.css',
  './css/components/Toast/Toast.css',
  './css/components/UpgradeCard/UpgradeCard.css',
  './css/components.css',
  './css/interface-motion.css',
  './css/keybinds.css',
  './css/layout/safe-area.css',
  './css/navigation-clean.css',
  './css/navigation-final.css',
  './css/navigation-redesign.css',
  './css/navigation-surface.css',
  './css/news-updates.css',
  './css/privacy-page.css',
  './css/privacy.css',
  './css/responsive.css',
  './css/scroll.css',
  './css/tap-area-upsize.css',
  './css/themes/autumn.css',
  './css/themes/seasonal-complete.css',
  './css/themes/seasons.css',
  './css/themes/spring.css',
  './css/themes/summer.css',
  './css/themes/winter.css',
  './css/visual-polish.css',
  './js/app.js',
  './js/audio-manager.js',
  './js/bundle.js',
  './js/config.js',
  './js/daily.js',
  './js/economy.js',
  './js/feedback.js',
  './js/platform.js',
  './js/privacy.js',
  './js/progression.js',
  './js/season-manager.js',
  './js/state.js',
  './js/storage.js',
  './js/ui.js',
  './js/utils.js',
  './src/database/database.js',
  './src/ui/components/AvatarButton/AvatarButton.css',
  './src/ui/components/AvatarButton/AvatarButton.js',
  './src/ui/components/BalancePanel/BalancePanel.css',
  './src/ui/components/BalancePanel/BalancePanel.js',
  './src/ui/components/BoostButton/BoostButton.css',
  './src/ui/components/BoostButton/BoostButton.js',
  './src/ui/components/BottomNavigation/BottomNavigation.css',
  './src/ui/components/BottomNavigation/BottomNavigation.js',
  './src/ui/components/DailyRewardCard/DailyRewardCard.css',
  './src/ui/components/DailyRewardCard/DailyRewardCard.js',
  './src/ui/components/FriendsButton/FriendsButton.css',
  './src/ui/components/FriendsButton/FriendsButton.js',
  './src/ui/components/Header/Header.css',
  './src/ui/components/Header/Header.js',
  './src/ui/components/LevelPanel/LevelPanel.css',
  './src/ui/components/LevelPanel/LevelPanel.js',
  './src/ui/components/NavigationItem/NavigationItem.css',
  './src/ui/components/NavigationItem/NavigationItem.js',
  './src/ui/components/NewsPanel/NewsPanel.css',
  './src/ui/components/NewsPanel/NewsPanel.js',
  './src/ui/components/ProfileCard/ProfileCard.css',
  './src/ui/components/ProfileCard/ProfileCard.js',
  './src/ui/components/StatCard/StatCard.css',
  './src/ui/components/StatCard/StatCard.js',
  './src/ui/components/TapButton/TapButton.css',
  './src/ui/components/TapButton/TapButton.js',
  './src/ui/components/TapTarget/TapTarget.css',
  './src/ui/components/TapTarget/TapTarget.js',
  './src/ui/components/Toast/Toast.css',
  './src/ui/components/Toast/Toast.js',
  './src/ui/components/UpgradeCard/UpgradeCard.css',
  './src/ui/components/UpgradeCard/UpgradeCard.js',
  './src/ui/components/registry.js',
  './src/ui/layout/grid.css',
  './src/ui/shell/shell.css',
  './assets/audio/README.txt',
  './assets/audio/sfx/boost.wav',
  './assets/audio/sfx/button.wav',
  './assets/audio/sfx/buy.wav',
  './assets/audio/sfx/reward.wav',
  './assets/audio/sfx/tap.wav',
  './assets/fonts/README.txt',
  './assets/fonts/font-packs.css',
  './assets/fonts/licenses/DejaVu-Font-LICENSE.txt',
  './assets/fonts/licenses/Inter-OFL-LICENSE.txt',
  './assets/fonts/packs/README.txt',
  './assets/fonts/packs/display/InterDisplay-Medium.otf',
  './assets/fonts/packs/display/README.txt',
  './assets/fonts/packs/numeric/DejaVuSansMono.ttf',
  './assets/fonts/packs/numeric/README.txt',
  './assets/fonts/packs/system/Inter-Bold.otf',
  './assets/fonts/packs/system/Inter-Medium.otf',
  './assets/fonts/packs/system/Inter-Regular.otf',
  './assets/fonts/packs/system/README.txt',
  './assets/hamster.webp',
  './icons/README.txt',
  './icons/apple-touch-icon.png',
  './icons/arrow.svg',
  './icons/battery.svg',
  './icons/bolt.svg',
  './icons/check.svg',
  './icons/coins.svg',
  './icons/download.svg',
  './icons/friends.svg',
  './icons/gift.svg',
  './icons/hand.svg',
  './icons/home.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './icons/image.svg',
  './icons/lock.svg',
  './icons/mine.svg',
  './icons/news.svg',
  './icons/settings.svg',
  './icons/shield.svg',
  './icons/star.svg',
  './icons/target.svg',
  './icons/trend.svg',
  './icons/user.svg',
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
