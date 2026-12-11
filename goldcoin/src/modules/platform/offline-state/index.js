"use strict";

// Independent GoldCoin source module. Not loaded by the production page yet.
const { createFeatureModule } = require("../../module-core.js");

module.exports = createFeatureModule({
  "id": "platform.offline-state",
  "group": "platform",
  "title": "Offline state",
  "description": "Normalizes connection state.",
  "action": "normalizeText",
  "options": {},
  "test": {
    "input": {
      "value": "  Gold   Coin "
    },
    "expected": "gold coin"
  }
});
