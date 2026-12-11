"use strict";

// Independent GoldCoin source module. Not loaded by the production page yet.
const { createFeatureModule } = require("../../module-core.js");

module.exports = createFeatureModule({
  "id": "performance.sampling",
  "group": "performance",
  "title": "Sampling",
  "description": "Selects every configured nth sample.",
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
