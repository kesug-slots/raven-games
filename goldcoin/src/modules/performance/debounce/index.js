"use strict";

// Independent GoldCoin source module. Not loaded by the production page yet.
const { createFeatureModule } = require("../../module-core.js");

module.exports = createFeatureModule({
  "id": "performance.debounce",
  "group": "performance",
  "title": "Debounce",
  "description": "Calculates the next allowed execution time.",
  "action": "cooldown",
  "options": {},
  "test": {
    "input": {
      "deadline": 20,
      "now": 8
    },
    "expected": 12
  }
});
