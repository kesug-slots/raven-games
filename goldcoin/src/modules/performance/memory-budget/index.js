"use strict";

// Independent GoldCoin source module. Not loaded by the production page yet.
const { createFeatureModule } = require("../../module-core.js");

module.exports = createFeatureModule({
  "id": "performance.memory-budget",
  "group": "performance",
  "title": "Memory budget",
  "description": "Calculates remaining memory budget.",
  "action": "subtract",
  "options": {},
  "test": {
    "input": {
      "left": 9,
      "right": 4
    },
    "expected": 5
  }
});
