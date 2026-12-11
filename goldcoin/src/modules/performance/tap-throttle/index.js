"use strict";

// Independent GoldCoin source module. Not loaded by the production page yet.
const { createFeatureModule } = require("../../module-core.js");

module.exports = createFeatureModule({
  "id": "performance.tap-throttle",
  "group": "performance",
  "title": "Tap throttle",
  "description": "Calculates remaining tap throttle time.",
  "action": "cooldown",
  "options": {},
  "test": {
    "input": {
      "deadline": 20,
      "now": 8
    },
    "expected": 12
  }
});
