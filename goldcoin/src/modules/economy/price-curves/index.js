"use strict";

// Independent GoldCoin source module. Not loaded by the production page yet.
const { createFeatureModule } = require("../../module-core.js");

module.exports = createFeatureModule({
  "id": "economy.price-curves",
  "group": "economy",
  "title": "Price curves",
  "description": "Calculates a simple exponential price curve.",
  "action": "costGrowth",
  "options": {},
  "test": {
    "input": {
      "base": 10,
      "growth": 1.5,
      "level": 2
    },
    "expected": 22.5
  }
});
