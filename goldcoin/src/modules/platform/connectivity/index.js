"use strict";

// Independent GoldCoin source module. Not loaded by the production page yet.
const { createFeatureModule } = require("../../module-core.js");

module.exports = createFeatureModule({
  "id": "platform.connectivity",
  "group": "platform",
  "title": "Connectivity",
  "description": "Combines multiple connectivity signals.",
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
