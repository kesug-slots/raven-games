"use strict";

// Independent GoldCoin source module. Not loaded by the production page yet.
const { createFeatureModule } = require("../../module-core.js");

module.exports = createFeatureModule({
  "id": "social.gift-rules",
  "group": "social",
  "title": "Gift rules",
  "description": "Checks whether a gift is affordable.",
  "action": "canAfford",
  "options": {},
  "test": {
    "input": {
      "balance": 20,
      "cost": 19
    },
    "expected": true
  }
});
