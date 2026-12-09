GOLDCOIN — MODULAR EDITION 2.0.0
RAVEN Games

WHAT CHANGED
- Split game logic into ES modules in ./js/.
- Kept the HTML page, stylesheet, images, icons, manifest and privacy page as separate files.
- Preserved the legacy local save key: kesug_tap_local_v1.
- Kept endless levels, upgrades, daily generated reward and daily tasks.
- Updated the service worker to precache all modules for offline use.
- No Node.js, build step, backend or portal SDK is required.

PROJECT STRUCTURE
index.html                 Main page structure
icons/*.svg                Standalone local SVG icons
css/base.css               Theme, reset and base layout
css/components.css         Cards, panels, controls and navigation
css/responsive.css         Mobile, tablet and desktop breakpoints
css/privacy.css            Privacy notice and profile privacy link
css/privacy-page.css       Standalone privacy page styles
css/scroll.css             Hidden scrollbar chrome with normal scrolling
js/config.js               Game defaults, upgrades and constants
js/utils.js                Formatting, dates, seeded random and DOM helpers
js/state.js                Shared runtime state
js/platform.js             Browser storage adapter
js/storage.js              Save loading, migration and persistence
js/progression.js          Levels, leagues, upgrade prices and income formulas
js/daily.js                Daily reward and daily mission generation
js/feedback.js             Toasts, sound and haptic feedback
js/economy.js              Taps, coins, purchases, boost and offline progress
js/ui.js                   Rendering, navigation and screen updates
js/app.js                  Startup, event wiring, timers and save import/export
js/privacy.js              Privacy page language switcher
assets/hamster.webp        Main mascot
icons/                     PWA icons
privacy.html               Privacy information
manifest.webmanifest       PWA metadata
sw.js                      Offline cache

RUN LOCALLY
ES modules and Service Worker require an HTTP(S) origin. Do not open index.html as file://.
For local testing, use any static local server or VS Code Live Server. No Node.js build tooling is needed.

PUBLISH
1. Upload the complete folder structure to the root of a GitHub Pages repository.
2. Enable GitHub Pages for the chosen branch and folder.
3. Open the public HTTPS address once while online. The service worker will cache the page, styles, assets and JS modules.
4. Install GoldCoin from the browser menu if you want the PWA experience.

SAVE COMPATIBILITY
The previous key kesug_tap_local_v1 is retained. The app migrates existing profile, balance, tap count, upgrades, daily state and settings into the modular runtime. Saves are local to the browser/device. Export a save from Profile before clearing browser data or moving to a different device.

NOTES
- Game coins are virtual points and have no cash value.
- There is no game backend or cross-device cloud sync.
- All JS modules are loaded directly by the browser; no bundler is required.


DIRECT PC LAUNCH
Double-click index.html. The game logic is loaded from js/bundle.js, so ES module restrictions on file:// no longer stop the buttons and balance. Keep the js/ folder beside index.html. For PWA installation, publish the folder to HTTPS hosting such as GitHub Pages.
