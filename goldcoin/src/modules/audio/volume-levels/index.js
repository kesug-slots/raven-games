"use strict";

// Independent GoldCoin source module. Not loaded by the production page yet.
const { createFeatureModule } = require("../../module-core.js");

module.exports = createFeatureModule({
  "id": "audio.volume-levels",
  "group": "audio",
  "title": "Volume levels",
  "description": "Clamps volume to the supported range.",
  "action": "clamp",
  "options": {},
  "test": {
    "input": {
      "value": 15,
      "min": 0,
      "max": 10
    },
    "expected": 10
  }
});
