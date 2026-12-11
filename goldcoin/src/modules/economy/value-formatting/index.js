"use strict";

// Independent GoldCoin source module. Not loaded by the production page yet.
const { createFeatureModule } = require("../../module-core.js");

module.exports = createFeatureModule({
  "id": "economy.value-formatting",
  "group": "economy",
  "title": "Value formatting",
  "description": "Rounds numeric values for display.",
  "action": "round",
  "options": {},
  "test": {
    "input": {
      "value": 3.14159,
      "precision": 2
    },
    "expected": 3.14
  }
});
