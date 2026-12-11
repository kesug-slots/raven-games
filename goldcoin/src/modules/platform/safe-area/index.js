"use strict";

// Independent GoldCoin source module. Not loaded by the production page yet.
const { createFeatureModule } = require("../../module-core.js");

module.exports = createFeatureModule({
  "id": "platform.safe-area",
  "group": "platform",
  "title": "Safe area",
  "description": "Calculates usable viewport after insets.",
  "action": "subtract",
  "options": {},
  "test": {
    "input": {
      "left": 9,
      "right": 4
    },
    "expected": 5
  }
});
