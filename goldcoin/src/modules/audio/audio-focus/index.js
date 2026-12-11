"use strict";

// Independent GoldCoin source module. Not loaded by the production page yet.
const { createFeatureModule } = require("../../module-core.js");

module.exports = createFeatureModule({
  "id": "audio.audio-focus",
  "group": "audio",
  "title": "Audio focus",
  "description": "Checks whether audio focus is available.",
  "action": "enabled",
  "options": {},
  "test": {
    "input": {
      "enabled": true,
      "blocked": false
    },
    "expected": true
  }
});
