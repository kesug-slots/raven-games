"use strict";

// Independent GoldCoin source module. Not loaded by the production page yet.
const { createFeatureModule } = require("../../module-core.js");

module.exports = createFeatureModule({
  "id": "upgrades.multiplier-rules",
  "group": "upgrades",
  "title": "Multiplier rules",
  "description": "Applies an upgrade multiplier.",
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
