"use strict";

// Independent GoldCoin source module. Not loaded by the production page yet.
const { createFeatureModule } = require("../../module-core.js");

module.exports = createFeatureModule({
  "id": "content.date-formatting",
  "group": "content",
  "title": "Date formatting",
  "description": "Normalizes a timestamp value.",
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
