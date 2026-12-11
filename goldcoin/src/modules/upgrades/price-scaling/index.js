"use strict";

// Independent GoldCoin source module. Not loaded by the production page yet.
const { createFeatureModule } = require("../../module-core.js");

module.exports = createFeatureModule({
  "id": "upgrades.price-scaling",
  "group": "upgrades",
  "title": "Price scaling",
  "description": "Calculates an exponential upgrade price.",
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
