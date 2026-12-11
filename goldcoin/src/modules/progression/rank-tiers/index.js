"use strict";

// Independent GoldCoin source module. Not loaded by the production page yet.
const { createFeatureModule } = require("../../module-core.js");

module.exports = createFeatureModule({
  "id": "progression.rank-tiers",
  "group": "progression",
  "title": "Rank tiers",
  "description": "Calculates percentage progress through a tier.",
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
