"use strict";

// Independent GoldCoin source module. Not loaded by the production page yet.
const { createFeatureModule } = require("../../module-core.js");

module.exports = createFeatureModule({
  "id": "energy.energy-events",
  "group": "energy",
  "title": "Energy events",
  "description": "Combines energy changes into a final value.",
  "action": "add",
  "options": {},
  "test": {
    "input": {
      "left": 4,
      "right": 3
    },
    "expected": 7
  }
});
