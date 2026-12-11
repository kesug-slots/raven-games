# GoldCoin PWA deployment — 3.1.3

The **only canonical public and Telegram Mini App URL** is:

`https://kesug-slots.github.io/raven-games/kesug%20slots.html`

The PWA manifest (`/manifest.webmanifest`) and service worker (`/goldcoin-sw.js`) are at the repository root because the canonical HTML file is also at the repository root. The PWA starts at `./kesug%20slots.html?source=pwa`, uses GoldCoin icons in `goldcoin/icons/`, and is scoped to the repository path. The root service worker only intercepts the GoldCoin entry and `/goldcoin/` assets; it leaves the RAVEN Games homepage and unrelated paths untouched.

The `/goldcoin/` address is only a compatibility alias that forwards to the canonical legacy URL. Do not use it in the Telegram bot or PWA manifest.

After publishing, open the canonical URL once. The new PWA controller removes a previous service-worker registration scoped to `/goldcoin/` and registers the root worker. To refresh the installed app's stored name/icon, remove the old Kesug Slots shortcut from the device and install GoldCoin again from the canonical URL. Browsers do not rename an already installed shortcut automatically.

No backend, npm, or build step is required. Service workers and PWA installation require HTTPS; GitHub Pages provides HTTPS.
