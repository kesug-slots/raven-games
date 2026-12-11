"use strict";

// Independent GoldCoin source module. Not loaded by the production page yet.
const { createFeatureModule } = require("../../module-core.js");

module.exports = createFeatureModule({
  "id": "ui.focus-management",
  "group": "ui",
  "title": "Focus management",
  "description": "Selects the next valid focus index.",
  "action": "increment",
  "options": {},
  "test": {
    "input": {
      "value": 4,
      "step": 2
    },
    "expected": 6
  }
});
