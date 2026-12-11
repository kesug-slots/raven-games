"use strict";

// Independent GoldCoin source module. Not loaded by the production page yet.
const { createFeatureModule } = require("../../module-core.js");

module.exports = createFeatureModule({
  "id": "progression.next-level",
  "group": "progression",
  "title": "Next level",
  "description": "Calculates remaining experience to a target.",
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
