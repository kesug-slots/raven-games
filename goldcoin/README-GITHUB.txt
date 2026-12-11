GOLDCOIN 3.1.8 — RAVEN Games

CANONICAL GAME / TELEGRAM MINI APP / PWA URL
https://kesug-slots.github.io/raven-games/kesug%20slots.html

Keep this exact public URL. The game entry HTML, PWA manifest and service worker live at the repository root. The game implementation, icons, CSS, JS and runtime APIs live under `goldcoin/`.

PUBLISH WITH GITHUB DESKTOP
1. Copy the full archive contents into the local `raven-games` repository folder.
2. Allow files to be replaced when prompted.
3. Commit to main, then Push origin.
4. Open the canonical URL above after GitHub Pages finishes publishing.

PWA
- Root `manifest.webmanifest` starts at `kesug%20slots.html`.
- Root `goldcoin-sw.js` controls the repository scope but intercepts only GoldCoin paths, leaving other RAVEN Games pages alone.
- GoldCoin icons are stored in `goldcoin/icons/`.
- `/goldcoin/` is only a compatibility redirect to the canonical URL.

RUNTIME
`goldcoin/src/runtime/` contains the production event bus, API facade, economy ledger, save validation, input guard, anti-cheat observer, Telegram bridge, PWA registration controller and performance frame batcher. They are loaded before `goldcoin/js/bundle.js` and used by the live game.

ANTI-CHEAT LIMITATION
The game is client-side and has no authoritative server. Anti-cheat detects suspicious activity locally but cannot make a local save tamper-proof or guarantee prevention of modified clients.

No Node.js, npm, backend, or build step is needed to play/publish. Node.js is only needed to run optional developer tests.
