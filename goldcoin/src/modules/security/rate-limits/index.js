"use strict";

// Independent GoldCoin source module. Not loaded by the production page yet.
const { createFeatureModule } = require("../../module-core.js");

module.exports = createFeatureModule({
  "id": "security.rate-limits",
  "group": "security",
  "title": "Rate limits",
  "description": "Calculates remaining request capacity.",
  "action": "max",
  "options": {},
  "test": {
    "input": {
      "value": 15,
      "limit": 10
    },
    "expected": 10
  }
});
