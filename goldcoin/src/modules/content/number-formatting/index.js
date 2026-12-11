"use strict";

// Independent GoldCoin source module. Not loaded by the production page yet.
const { createFeatureModule } = require("../../module-core.js");

module.exports = createFeatureModule({
  "id": "content.number-formatting",
  "group": "content",
  "title": "Number formatting",
  "description": "Rounds a value to display precision.",
  "action": "round",
  "options": {},
  "test": {
    "input": {
      "value": 3.14159,
      "precision": 2
    },
    "expected": 3.14
  }
});
