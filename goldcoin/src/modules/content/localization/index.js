"use strict";

// Independent GoldCoin source module. Not loaded by the production page yet.
const { createFeatureModule } = require("../../module-core.js");

module.exports = createFeatureModule({
  "id": "content.localization",
  "group": "content",
  "title": "Localization",
  "description": "Normalizes a locale identifier.",
  "action": "normalizeText",
  "options": {},
  "test": {
    "input": {
      "value": "  Gold   Coin "
    },
    "expected": "gold coin"
  }
});
