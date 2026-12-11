"use strict";

// Independent GoldCoin source module. Not loaded by the production page yet.
const { createFeatureModule } = require("../../module-core.js");

module.exports = createFeatureModule({
  "id": "economy.tax-balancing",
  "group": "economy",
  "title": "Economy balancing",
  "description": "Calculates a configurable virtual fee or deduction.",
  "action": "percentOf",
  "options": {},
  "test": {
    "input": {
      "base": 80,
      "percent": 25
    },
    "expected": 20
  }
});
