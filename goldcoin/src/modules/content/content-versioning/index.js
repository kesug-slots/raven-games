"use strict";

// Independent GoldCoin source module. Not loaded by the production page yet.
const { createFeatureModule } = require("../../module-core.js");

module.exports = createFeatureModule({
  "id": "content.content-versioning",
  "group": "content",
  "title": "Content versioning",
  "description": "Compares content versions.",
  "action": "difference",
  "options": {},
  "test": {
    "input": {
      "left": 10,
      "right": 4
    },
    "expected": 6
  }
});
