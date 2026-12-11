"use strict";

// Independent GoldCoin source module. Not loaded by the production page yet.
const { createFeatureModule } = require("../../module-core.js");

module.exports = createFeatureModule({
  "id": "upgrades.upgrade-search",
  "group": "upgrades",
  "title": "Upgrade search",
  "description": "Normalizes a search term.",
  "action": "normalizeText",
  "options": {},
  "test": {
    "input": {
      "value": "  Gold   Coin "
    },
    "expected": "gold coin"
  }
});
