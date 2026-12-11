"use strict";

// Independent GoldCoin source module. Not loaded by the production page yet.
const { createFeatureModule } = require("../../module-core.js");

module.exports = createFeatureModule({
  "id": "ui.animation-budget",
  "group": "ui",
  "title": "Animation budget",
  "description": "Caps simultaneous animation work.",
  "action": "max",
  "options": {},
  "test": {
    "input": {
      "value": 15,
      "limit": 10
    },
    "expected": 10
  }
});
