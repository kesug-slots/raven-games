"use strict";

// Independent GoldCoin source module. Not loaded by the production page yet.
const { createFeatureModule } = require("../../module-core.js");

module.exports = createFeatureModule({
  "id": "energy.offline-recovery",
  "group": "energy",
  "title": "Offline recovery",
  "description": "Calculates recovery during an offline interval.",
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
