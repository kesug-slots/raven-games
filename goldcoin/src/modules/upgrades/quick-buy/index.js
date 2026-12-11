"use strict";

// Independent GoldCoin source module. Not loaded by the production page yet.
const { createFeatureModule } = require("../../module-core.js");

module.exports = createFeatureModule({
  "id": "upgrades.quick-buy",
  "group": "upgrades",
  "title": "Quick buy",
  "description": "Calculates how many levels are affordable.",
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
