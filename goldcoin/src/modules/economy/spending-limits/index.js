"use strict";

// Independent GoldCoin source module. Not loaded by the production page yet.
const { createFeatureModule } = require("../../module-core.js");

module.exports = createFeatureModule({
  "id": "economy.spending-limits",
  "group": "economy",
  "title": "Spending limits",
  "description": "Caps spendable amounts to configured limits.",
  "action": "max",
  "options": {},
  "test": {
    "input": {
      "value": 15,
      "limit": 10
    },
    "expected": 10
  }
});
