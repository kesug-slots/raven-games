"use strict";

// Independent GoldCoin source module. Not loaded by the production page yet.
const { createFeatureModule } = require("../../module-core.js");

module.exports = createFeatureModule({
  "id": "energy.low-energy-alerts",
  "group": "energy",
  "title": "Low energy alerts",
  "description": "Calculates energy remaining below a warning threshold.",
  "action": "max",
  "options": {},
  "test": {
    "input": {
      "value": 15,
      "limit": 10
    },
    "expected": 10
  }
});
