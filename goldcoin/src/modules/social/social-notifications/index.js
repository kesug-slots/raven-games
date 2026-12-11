"use strict";

// Independent GoldCoin source module. Not loaded by the production page yet.
const { createFeatureModule } = require("../../module-core.js");

module.exports = createFeatureModule({
  "id": "social.social-notifications",
  "group": "social",
  "title": "Social notifications",
  "description": "Deduplicates social notification IDs.",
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
