"use strict";

// Independent GoldCoin source module. Not loaded by the production page yet.
const { createFeatureModule } = require("../../module-core.js");

module.exports = createFeatureModule({
  "id": "upgrades.stat-modifiers",
  "group": "upgrades",
  "title": "Stat modifiers",
  "description": "Totals numeric stat modifiers.",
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
