"use strict";

// Independent GoldCoin source module. Not loaded by the production page yet.
const { createFeatureModule } = require("../../module-core.js");

module.exports = createFeatureModule({
  "id": "audio.sound-catalog",
  "group": "audio",
  "title": "Sound catalog",
  "description": "Deduplicates sound identifiers.",
  "action": "unique",
  "options": {},
  "test": {
    "input": {
      "values": [
        "a",
        "a",
        "b"
      ]
    },
    "expected": [
      "a",
      "b"
    ]
  }
});
