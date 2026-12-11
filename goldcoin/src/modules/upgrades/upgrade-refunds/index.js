"use strict";

// Independent GoldCoin source module. Not loaded by the production page yet.
const { createFeatureModule } = require("../../module-core.js");

module.exports = createFeatureModule({
  "id": "upgrades.upgrade-refunds",
  "group": "upgrades",
  "title": "Upgrade refunds",
  "description": "Calculates a percentage refund.",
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
