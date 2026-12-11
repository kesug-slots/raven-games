"use strict";

// Independent GoldCoin source module. Not loaded by the production page yet.
const { createFeatureModule } = require("../../module-core.js");

module.exports = createFeatureModule({
  "id": "progression.daily-goals",
  "group": "progression",
  "title": "Daily goals",
  "description": "Calculates goal completion progress.",
  "action": "progress",
  "options": {},
  "test": {
    "input": {
      "value": 4,
      "target": 8
    },
    "expected": 50
  }
});
