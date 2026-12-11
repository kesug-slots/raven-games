"use strict";

// Independent GoldCoin source module. Not loaded by the production page yet.
const { createFeatureModule } = require("../../module-core.js");

module.exports = createFeatureModule({
  "id": "progression.streak-tracking",
  "group": "progression",
  "title": "Streak tracking",
  "description": "Calculates current streak progress.",
  "action": "increment",
  "options": {},
  "test": {
    "input": {
      "value": 4,
      "step": 2
    },
    "expected": 6
  }
});
