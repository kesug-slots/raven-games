"use strict";

// Independent GoldCoin source module. Not loaded by the production page yet.
const { createFeatureModule } = require("../../module-core.js");

module.exports = createFeatureModule({
  "id": "audio.effect-priority",
  "group": "audio",
  "title": "Effect priority",
  "description": "Sorts audio effects by priority.",
  "action": "sortBy",
  "options": {
    "field": "priority"
  },
  "test": {
    "input": {
      "values": [
        {
          "priority": 3
        },
        {
          "priority": 1
        }
      ]
    },
    "expected": [
      {
        "priority": 1
      },
      {
        "priority": 3
      }
    ]
  }
});
