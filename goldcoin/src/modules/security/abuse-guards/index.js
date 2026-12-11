"use strict";

// Independent GoldCoin source module. Not loaded by the production page yet.
const { createFeatureModule } = require("../../module-core.js");

module.exports = createFeatureModule({
  "id": "security.abuse-guards",
  "group": "security",
  "title": "Abuse guards",
  "description": "Checks a configurable numeric threshold.",
  "action": "canAfford",
  "options": {},
  "test": {
    "input": {
      "balance": 20,
      "cost": 19
    },
    "expected": true
  }
});
