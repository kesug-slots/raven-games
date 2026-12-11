"use strict";

// Independent GoldCoin source module. Not loaded by the production page yet.
const { createFeatureModule } = require("../../module-core.js");

module.exports = createFeatureModule({
  "id": "persistence.quota-checks",
  "group": "persistence",
  "title": "Quota checks",
  "description": "Calculates remaining storage quota.",
  "action": "subtract",
  "options": {},
  "test": {
    "input": {
      "left": 9,
      "right": 4
    },
    "expected": 5
  }
});
