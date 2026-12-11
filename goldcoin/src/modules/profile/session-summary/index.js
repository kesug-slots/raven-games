"use strict";

// Independent GoldCoin source module. Not loaded by the production page yet.
const { createFeatureModule } = require("../../module-core.js");

module.exports = createFeatureModule({
  "id": "profile.session-summary",
  "group": "profile",
  "title": "Session summary",
  "description": "Calculates session duration per second rate.",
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
