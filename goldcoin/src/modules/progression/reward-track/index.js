"use strict";

// Independent GoldCoin source module. Not loaded by the production page yet.
const { createFeatureModule } = require("../../module-core.js");

module.exports = createFeatureModule({
  "id": "progression.reward-track",
  "group": "progression",
  "title": "Reward track",
  "description": "Calculates position on a reward track.",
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
