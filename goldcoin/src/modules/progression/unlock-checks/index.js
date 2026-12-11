"use strict";

// Independent GoldCoin source module. Not loaded by the production page yet.
const { createFeatureModule } = require("../../module-core.js");

module.exports = createFeatureModule({
  "id": "progression.unlock-checks",
  "group": "progression",
  "title": "Unlock checks",
  "description": "Checks a numeric unlock requirement.",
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
