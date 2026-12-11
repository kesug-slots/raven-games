"use strict";

// Independent GoldCoin source module. Not loaded by the production page yet.
const { createFeatureModule } = require("../../module-core.js");

module.exports = createFeatureModule({
  "id": "content.tutorial-steps",
  "group": "content",
  "title": "Tutorial steps",
  "description": "Calculates tutorial completion percentage.",
  "action": "progress",
  "options": {},
  "test": {
    "input": {
      "value": 4,
      "target": 8
    },
    "expected": 50
  }
});
