"use strict";

// Independent GoldCoin source module. Not loaded by the production page yet.
const { createFeatureModule } = require("../../module-core.js");

module.exports = createFeatureModule({
  "id": "persistence.storage-keys",
  "group": "persistence",
  "title": "Storage keys",
  "description": "Normalizes a storage key.",
  "action": "sanitizeKey",
  "options": {},
  "test": {
    "input": {
      "value": " Gold Coin / Tap! "
    },
    "expected": "gold-coin-tap"
  }
});
