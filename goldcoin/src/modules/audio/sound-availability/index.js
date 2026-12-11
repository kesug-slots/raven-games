"use strict";

// Independent GoldCoin source module. Not loaded by the production page yet.
const { createFeatureModule } = require("../../module-core.js");

module.exports = createFeatureModule({
  "id": "audio.sound-availability",
  "group": "audio",
  "title": "Sound availability",
  "description": "Checks if a requested sound exists.",
  "action": "any",
  "options": {},
  "test": {
    "input": {
      "values": [
        false,
        0,
        true
      ]
    },
    "expected": true
  }
});
