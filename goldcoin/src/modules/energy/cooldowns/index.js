"use strict";

// Independent GoldCoin source module. Not loaded by the production page yet.
const { createFeatureModule } = require("../../module-core.js");

module.exports = createFeatureModule({
  "id": "energy.cooldowns",
  "group": "energy",
  "title": "Cooldowns",
  "description": "Calculates remaining cooldown time.",
  "action": "cooldown",
  "options": {},
  "test": {
    "input": {
      "deadline": 20,
      "now": 8
    },
    "expected": 12
  }
});
