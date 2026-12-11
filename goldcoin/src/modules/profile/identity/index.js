"use strict";

// Independent GoldCoin source module. Not loaded by the production page yet.
const { createFeatureModule } = require("../../module-core.js");

module.exports = createFeatureModule({
  "id": "profile.identity",
  "group": "profile",
  "title": "Player identity",
  "description": "Normalizes a player nickname.",
  "action": "normalizeText",
  "options": {},
  "test": {
    "input": {
      "value": "  Gold   Coin "
    },
    "expected": "gold coin"
  }
});
