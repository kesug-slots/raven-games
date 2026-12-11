"use strict";

// Independent GoldCoin source module. Not loaded by the production page yet.
const { createFeatureModule } = require("../../module-core.js");

module.exports = createFeatureModule({
  "id": "profile.locale-settings",
  "group": "profile",
  "title": "Locale settings",
  "description": "Normalizes locale tags.",
  "action": "normalizeText",
  "options": {},
  "test": {
    "input": {
      "value": "  Gold   Coin "
    },
    "expected": "gold coin"
  }
});
