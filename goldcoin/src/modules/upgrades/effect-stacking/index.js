"use strict";

// Independent GoldCoin source module. Not loaded by the production page yet.
const { createFeatureModule } = require("../../module-core.js");

module.exports = createFeatureModule({
  "id": "upgrades.effect-stacking",
  "group": "upgrades",
  "title": "Effect stacking",
  "description": "Combines multiple additive effects.",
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
