"use strict";

// Independent GoldCoin source module. Not loaded by the production page yet.
const { createFeatureModule } = require("../../module-core.js");

module.exports = createFeatureModule({
  "id": "upgrades.unlock-prerequisites",
  "group": "upgrades",
  "title": "Unlock prerequisites",
  "description": "Checks whether all requirements are present.",
  "action": "all",
  "options": {},
  "test": {
    "input": {
      "values": [
        true,
        1,
        "yes"
      ]
    },
    "expected": true
  }
});
