GoldCoin 2.3.0 — Coin Clicker / RAVEN Games

GoldCoin is an offline-first browser idle/tap game. Open index.html directly in a modern browser; no Node.js or local server is required. PWA installation and offline app-shell caching are available when hosted over HTTPS.

2.3.0 changes:
- Removed the Empire section and its gameplay systems from the active game.
- Removed the Empire navigation entry and replaced it with a detailed announcement page for the next RAVEN Games project.
- Rebuilt the bottom navigation as a fixed, full-width bar anchored to the bottom edge. The bar uses a dark dimmed solid surface with no blur and no floating-pill effect.
- Kept legacy Empire save fields in the save migration for compatibility; they are no longer used by the game.
- Preserved the existing GoldCoin save key and the regular tap, upgrades, daily rewards, leaderboard, profile and import/export systems.

Launch: double-click index.html. For PWA installation, publish the folder to an HTTPS static host such as GitHub Pages.


GoldCoin 2.4.0 Modular Architecture
See ARCHITECTURE.txt for the expanded folder map, component boundaries, local audio and seasonal themes. Direct file:// launch is retained through the classic-script runtime bundle.

Seasonal appearance: the app automatically selects a complete winter, spring, summer or autumn visual system using the device calendar. The theme covers the full interface, not only the page background.


Motion styles are organized in css/animations/ by purpose. The navigation remains translucent without backdrop blur; its tint is stronger so page text does not dominate through it.
