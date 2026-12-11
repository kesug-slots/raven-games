"use strict";

// Independent GoldCoin source module. Not loaded by the production page yet.
const { createFeatureModule } = require("../../module-core.js");

module.exports = createFeatureModule({
  "id": "audio.sound-throttling",
  "group": "audio",
  "title": "Sound throttling",
  "description": "Calculates the remaining sound cooldown.",
  "action": "cooldown",
  "options": {},
  "test": {
    "input": {
      "deadline": 20,
      "now": 8
    },
    "expected": 12
  }
});
