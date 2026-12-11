# GoldCoin 3.1.2 architecture

## Production runtime

- `index.html` — standalone GoldCoin game entry point inside `/goldcoin/`.
- `js/bundle.js` — production runtime loaded by the page. It remains a classic script for static hosting.
- `js/` — existing production and legacy source modules for gameplay, economy, progression, persistence, platform, UI and audio.
- `src/ui/components/` — individual interface components and their styles.
- `src/database/` — local game data resources.
- `css/` — base design, responsive layout, seasonal themes, motion and tap performance.
- `assets/` and `icons/` — graphics, sound, fonts and install icons.

## Expanded source library

- `src/modules/` — 192 isolated modules in 12 domains. Each module has its own folder, `index.js` implementation, and `module.json` metadata.
- `src/modules/module-core.js` — shared deterministic operations.
- `src/modules/module-catalog.json` — complete source module inventory.
- `tools/test-modules.js` — optional Node.js test runner for the source library.

The expanded modules are not loaded by the production page yet. They are organized for gradual migration and test review, so this source-architecture release does not change the live game or existing save data. No npm install or build step is needed to play or publish the game.

## Public URLs and saves

The established website / Telegram Mini App URL remains `https://kesug-slots.github.io/raven-games/kesug%20slots.html`. The legacy file continues to forward to the standalone game. The PWA itself is scoped to `/goldcoin/`.

The local save key `kesug_tap_local_v1` is deliberately unchanged so existing saves on this origin remain readable.
