"use strict";

// Independent GoldCoin source module. Not loaded by the production page yet.
const { createFeatureModule } = require("../../module-core.js");

module.exports = createFeatureModule({
  "id": "security.data-integrity",
  "group": "security",
  "title": "Data integrity",
  "description": "Compares expected and actual fingerprints.",
  "action": "checksum",
  "options": {},
  "test": {
    "input": {
      "value": "abc"
    },
    "expected": 294
  }
});
