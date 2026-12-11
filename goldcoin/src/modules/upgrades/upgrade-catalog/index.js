"use strict";

// Independent GoldCoin source module. Not loaded by the production page yet.
const { createFeatureModule } = require("../../module-core.js");

module.exports = createFeatureModule({
  "id": "upgrades.upgrade-catalog",
  "group": "upgrades",
  "title": "Upgrade catalog",
  "description": "Removes duplicate upgrade identifiers.",
  "action": "unique",
  "options": {},
  "test": {
    "input": {
      "values": [
        "a",
        "a",
        "b"
      ]
    },
    "expected": [
      "a",
      "b"
    ]
  }
});
