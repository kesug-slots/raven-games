"use strict";

// Independent GoldCoin source module. Not loaded by the production page yet.
const { createFeatureModule } = require("../../module-core.js");

module.exports = createFeatureModule({
  "id": "upgrades.upgrade-sort",
  "group": "upgrades",
  "title": "Upgrade sort",
  "description": "Sorts numeric upgrade values.",
  "action": "sortNumbers",
  "options": {},
  "test": {
    "input": {
      "values": [
        3,
        1,
        2
      ]
    },
    "expected": [
      1,
      2,
      3
    ]
  }
});
