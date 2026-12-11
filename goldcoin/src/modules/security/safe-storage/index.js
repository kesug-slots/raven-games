"use strict";

// Independent GoldCoin source module. Not loaded by the production page yet.
const { createFeatureModule } = require("../../module-core.js");

module.exports = createFeatureModule({
  "id": "security.safe-storage",
  "group": "security",
  "title": "Safe storage",
  "description": "Selects an allowed storage strategy.",
  "action": "selectFirst",
  "options": {},
  "test": {
    "input": {
      "values": [
        null,
        "GoldCoin"
      ]
    },
    "expected": "GoldCoin"
  }
});
