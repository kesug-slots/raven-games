"use strict";

// Independent GoldCoin source module. Not loaded by the production page yet.
const { createFeatureModule } = require("../../module-core.js");

module.exports = createFeatureModule({
  "id": "progression.quest-progress",
  "group": "progression",
  "title": "Quest progress",
  "description": "Calculates quest completion percentage.",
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
