# GoldCoin runtime architecture — 3.1.3

The production page loads the scripts in `src/runtime/` before `js/bundle.js`. They create `window.GoldCoinAPI` and are wired into the live game:

- `core/event-bus.js` and `core/module-registry.js`: typed in-page events and runtime module registration.
- `security/audit-log.js`, `save-validator.js`, `input-guard.js`, `anti-cheat.js`: import validation, nickname sanitisation, invariant checks, and tap-rate anomaly observation.
- `economy/reward-policy.js` and `ledger.js`: validate rewards, perform purchase debits, and keep a bounded local transaction history.
- `performance/frame-batcher.js`: coalesces tap-driven UI updates into one animation frame.
- `analytics/session-metrics.js`: local, in-memory counters; no analytics endpoint is contacted.
- `persistence/import-migrations.js`: strips unsafe object keys and preserves old save layouts before normalisation.
- `platform/device-capabilities.js`, `telegram-bridge.js`, `pwa-controller.js`: feature detection, safe Telegram Mini App integration, and migration to the canonical root service worker.
- `api/game-api.js`: stable facade exposed as `window.GoldCoinAPI`.

## Anti-cheat boundary

GoldCoin is a client-side/offline game with no authoritative game server. The anti-cheat module can detect abnormal tap rates and invalid state invariants, record local audit signals, and validate imported saves. It cannot make local storage tamper-proof, verify a player's device, or prevent a technically skilled user from editing client code. It intentionally does not auto-ban or block normal taps.

## Existing source-module library

The 208 files under `src/modules/` are separately testable calculation/utility modules. They are not all loaded by the production page. The production integration described above lives in `src/runtime/`; use those APIs from gameplay code rather than assuming every catalog entry is a live service.
