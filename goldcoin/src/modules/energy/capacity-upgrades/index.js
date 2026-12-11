"use strict";

// Independent GoldCoin source module. Not loaded by the production page yet.
const { createFeatureModule } = require("../../module-core.js");

module.exports = createFeatureModule({
  "id": "energy.capacity-upgrades",
  "group": "energy",
  "title": "Capacity upgrades",
  "description": "Calculates a capacity increase.",
  "action": "increment",
  "options": {},
  "test": {
    "input": {
      "value": 4,
      "step": 2
    },
    "expected": 6
  }
});
