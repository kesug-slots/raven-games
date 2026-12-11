"use strict";

// Independent GoldCoin source module. Not loaded by the production page yet.
const { createFeatureModule } = require("../../module-core.js");

module.exports = createFeatureModule({
  "id": "energy.refill-rules",
  "group": "energy",
  "title": "Refill rules",
  "description": "Calculates the amount required to refill energy.",
  "action": "subtract",
  "options": {},
  "test": {
    "input": {
      "left": 9,
      "right": 4
    },
    "expected": 5
  }
});
