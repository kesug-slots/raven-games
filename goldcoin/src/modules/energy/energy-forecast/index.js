"use strict";

// Independent GoldCoin source module. Not loaded by the production page yet.
const { createFeatureModule } = require("../../module-core.js");

module.exports = createFeatureModule({
  "id": "energy.energy-forecast",
  "group": "energy",
  "title": "Energy forecast",
  "description": "Estimates energy after a time interval.",
  "action": "rate",
  "options": {},
  "test": {
    "input": {
      "amount": 30,
      "duration": 5
    },
    "expected": 6
  }
});
