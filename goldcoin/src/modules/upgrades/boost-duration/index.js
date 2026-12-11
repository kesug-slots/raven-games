"use strict";

// Independent GoldCoin source module. Not loaded by the production page yet.
const { createFeatureModule } = require("../../module-core.js");

module.exports = createFeatureModule({
  "id": "upgrades.boost-duration",
  "group": "upgrades",
  "title": "Boost duration",
  "description": "Calculates total duration from stacked seconds.",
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
