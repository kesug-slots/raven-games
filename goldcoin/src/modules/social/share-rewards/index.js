"use strict";

// Independent GoldCoin source module. Not loaded by the production page yet.
const { createFeatureModule } = require("../../module-core.js");

module.exports = createFeatureModule({
  "id": "social.share-rewards",
  "group": "social",
  "title": "Share rewards",
  "description": "Calculates a bounded share reward.",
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
