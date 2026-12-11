"use strict";

// Independent GoldCoin source module. Not loaded by the production page yet.
const { createFeatureModule } = require("../../module-core.js");

module.exports = createFeatureModule({
  "id": "ui.tap-feedback",
  "group": "ui",
  "title": "Tap feedback",
  "description": "Calculates a feedback strength percentage.",
  "action": "percentOf",
  "options": {},
  "test": {
    "input": {
      "base": 80,
      "percent": 25
    },
    "expected": 20
  }
});
