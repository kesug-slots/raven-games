"use strict";

// Independent GoldCoin source module. Not loaded by the production page yet.
const { createFeatureModule } = require("../../module-core.js");

module.exports = createFeatureModule({
  "id": "energy.activity-gates",
  "group": "energy",
  "title": "Activity gates",
  "description": "Checks whether enough energy is available.",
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
