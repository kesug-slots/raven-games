"use strict";

// Independent GoldCoin source module. Not loaded by the production page yet.
const { createFeatureModule } = require("../../module-core.js");

module.exports = createFeatureModule({
  "id": "progression.season-xp",
  "group": "progression",
  "title": "Season XP",
  "description": "Aggregates seasonal experience.",
  "action": "sum",
  "options": {},
  "test": {
    "input": {
      "values": [
        1,
        2,
        3
      ]
    },
    "expected": 6
  }
});
