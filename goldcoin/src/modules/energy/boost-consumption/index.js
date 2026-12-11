"use strict";

// Independent GoldCoin source module. Not loaded by the production page yet.
const { createFeatureModule } = require("../../module-core.js");

module.exports = createFeatureModule({
  "id": "energy.boost-consumption",
  "group": "energy",
  "title": "Boost consumption",
  "description": "Calculates the total energy consumed by a boost.",
  "action": "multiply",
  "options": {},
  "test": {
    "input": {
      "value": 5,
      "factor": 3
    },
    "expected": 15
  }
});
