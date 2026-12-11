"use strict";

// Independent GoldCoin source module. Not loaded by the production page yet.
const { createFeatureModule } = require("../../module-core.js");

module.exports = createFeatureModule({
  "id": "persistence.recovery",
  "group": "persistence",
  "title": "Recovery",
  "description": "Clamps recovered progress to valid bounds.",
  "action": "clamp",
  "options": {},
  "test": {
    "input": {
      "value": 15,
      "min": 0,
      "max": 10
    },
    "expected": 10
  }
});
