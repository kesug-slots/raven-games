"use strict";

// Independent GoldCoin source module. Not loaded by the production page yet.
const { createFeatureModule } = require("../../module-core.js");

module.exports = createFeatureModule({
  "id": "upgrades.upgrade-levels",
  "group": "upgrades",
  "title": "Upgrade levels",
  "description": "Clamps an upgrade level to its supported range.",
  "action": "clamp",
  "options": {},
  "test": {
    "input": {
      "value": 15,
      "min": 0,
      "max": 10
    },
    "expected": 10
  }
});
