"use strict";

// Independent GoldCoin source module. Not loaded by the production page yet.
const { createFeatureModule } = require("../../module-core.js");

module.exports = createFeatureModule({
  "id": "economy.bonus-engine",
  "group": "economy",
  "title": "Bonus engine",
  "description": "Combines additive rewards and limited bonus multipliers.",
  "action": "add",
  "options": {},
  "test": {
    "input": {
      "left": 4,
      "right": 3
    },
    "expected": 7
  }
});
