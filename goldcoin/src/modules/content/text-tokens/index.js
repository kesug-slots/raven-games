"use strict";

// Independent GoldCoin source module. Not loaded by the production page yet.
const { createFeatureModule } = require("../../module-core.js");

module.exports = createFeatureModule({
  "id": "content.text-tokens",
  "group": "content",
  "title": "Text tokens",
  "description": "Replaces duplicate text-token names.",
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
