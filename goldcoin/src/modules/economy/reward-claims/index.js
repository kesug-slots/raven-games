"use strict";

// Independent GoldCoin source module. Not loaded by the production page yet.
const { createFeatureModule } = require("../../module-core.js");

module.exports = createFeatureModule({
  "id": "economy.reward-claims",
  "group": "economy",
  "title": "Reward claims",
  "description": "Calculates claimable reward totals.",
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
