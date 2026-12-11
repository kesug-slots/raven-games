"use strict";

// Independent GoldCoin source module. Not loaded by the production page yet.
const { createFeatureModule } = require("../../module-core.js");

module.exports = createFeatureModule({
  "id": "performance.animation-throttle",
  "group": "performance",
  "title": "Animation throttle",
  "description": "Scales animation work based on visibility.",
  "action": "multiply",
  "options": {},
  "test": {
    "input": {
      "value": 5,
      "factor": 3
    },
    "expected": 15
  }
});
