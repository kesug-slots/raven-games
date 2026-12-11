"use strict";

// Independent GoldCoin source module. Not loaded by the production page yet.
const { createFeatureModule } = require("../../module-core.js");

module.exports = createFeatureModule({
  "id": "persistence.autosave-policy",
  "group": "persistence",
  "title": "Autosave policy",
  "description": "Calculates whether autosave is due.",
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
