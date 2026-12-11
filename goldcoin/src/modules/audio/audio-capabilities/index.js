"use strict";

// Independent GoldCoin source module. Not loaded by the production page yet.
const { createFeatureModule } = require("../../module-core.js");

module.exports = createFeatureModule({
  "id": "audio.audio-capabilities",
  "group": "audio",
  "title": "Audio capabilities",
  "description": "Counts available audio capabilities.",
  "action": "count",
  "options": {},
  "test": {
    "input": {
      "values": [
        1,
        2,
        3
      ]
    },
    "expected": 3
  }
});
