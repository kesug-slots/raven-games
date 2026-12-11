"use strict";

// Independent GoldCoin source module. Not loaded by the production page yet.
const { createFeatureModule } = require("../../module-core.js");

module.exports = createFeatureModule({
  "id": "ui.input-validation",
  "group": "ui",
  "title": "Input validation",
  "description": "Validates required input values.",
  "action": "required",
  "options": {},
  "test": {
    "input": {
      "fields": [
        "id",
        "name"
      ],
      "record": {
        "id": 1,
        "name": "GoldCoin"
      }
    },
    "expected": true
  }
});
