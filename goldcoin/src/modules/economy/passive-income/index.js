"use strict";

// Independent GoldCoin source module. Not loaded by the production page yet.
const { createFeatureModule } = require("../../module-core.js");

module.exports = createFeatureModule({
  "id": "economy.passive-income",
  "group": "economy",
  "title": "Passive income",
  "description": "Calculates passive coin production over time.",
  "action": "rate",
  "options": {},
  "test": {
    "input": {
      "amount": 30,
      "duration": 5
    },
    "expected": 6
  }
});
