"use strict";

// Independent GoldCoin source module. Not loaded by the production page yet.
const { createFeatureModule } = require("../../module-core.js");

module.exports = createFeatureModule({
  "id": "energy.regeneration",
  "group": "energy",
  "title": "Regeneration",
  "description": "Calculates regenerated energy over elapsed time.",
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
