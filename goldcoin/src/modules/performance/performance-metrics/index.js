"use strict";

// Independent GoldCoin source module. Not loaded by the production page yet.
const { createFeatureModule } = require("../../module-core.js");

module.exports = createFeatureModule({
  "id": "performance.performance-metrics",
  "group": "performance",
  "title": "Performance metrics",
  "description": "Averages numeric performance samples.",
  "action": "average",
  "options": {},
  "test": {
    "input": {
      "values": [
        2,
        4,
        6
      ]
    },
    "expected": 4
  }
});
