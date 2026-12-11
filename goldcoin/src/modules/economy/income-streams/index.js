"use strict";

// Independent GoldCoin source module. Not loaded by the production page yet.
const { createFeatureModule } = require("../../module-core.js");

module.exports = createFeatureModule({
  "id": "economy.income-streams",
  "group": "economy",
  "title": "Income streams",
  "description": "Aggregates multiple income streams.",
  "action": "sum",
  "options": {},
  "test": {
    "input": {
      "values": [
        1,
        2,
        3
      ]
    },
    "expected": 6
  }
});
