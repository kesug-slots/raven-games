"use strict";

// Independent GoldCoin source module. Not loaded by the production page yet.
const { createFeatureModule } = require("../../module-core.js");

module.exports = createFeatureModule({
  "id": "economy.tap-rewards",
  "group": "economy",
  "title": "Tap rewards",
  "description": "Calculates base and bonus rewards from a tap.",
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
