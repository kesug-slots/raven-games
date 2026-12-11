"use strict";

// Independent GoldCoin source module. Not loaded by the production page yet.
const { createFeatureModule } = require("../../module-core.js");

module.exports = createFeatureModule({
  "id": "economy.exchange-rates",
  "group": "economy",
  "title": "Exchange rates",
  "description": "Converts between virtual coin denominations.",
  "action": "ratio",
  "options": {},
  "test": {
    "input": {
      "numerator": 8,
      "denominator": 4
    },
    "expected": 2
  }
});
