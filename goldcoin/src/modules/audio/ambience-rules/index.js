"use strict";

// Independent GoldCoin source module. Not loaded by the production page yet.
const { createFeatureModule } = require("../../module-core.js");

module.exports = createFeatureModule({
  "id": "audio.ambience-rules",
  "group": "audio",
  "title": "Ambience rules",
  "description": "Calculates ambience gain.",
  "action": "multiply",
  "options": {},
  "test": {
    "input": {
      "value": 5,
      "factor": 3
    },
    "expected": 15
  }
});
