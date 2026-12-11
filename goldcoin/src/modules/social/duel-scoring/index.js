"use strict";

// Independent GoldCoin source module. Not loaded by the production page yet.
const { createFeatureModule } = require("../../module-core.js");

module.exports = createFeatureModule({
  "id": "social.duel-scoring",
  "group": "social",
  "title": "Duel scoring",
  "description": "Calculates score difference.",
  "action": "difference",
  "options": {},
  "test": {
    "input": {
      "left": 10,
      "right": 4
    },
    "expected": 6
  }
});
