"use strict";

// Independent GoldCoin source module. Not loaded by the production page yet.
const { createFeatureModule } = require("../../module-core.js");

module.exports = createFeatureModule({
  "id": "persistence.save-integrity",
  "group": "persistence",
  "title": "Save integrity",
  "description": "Checks a simple checksum field.",
  "action": "checksum",
  "options": {},
  "test": {
    "input": {
      "value": "abc"
    },
    "expected": 294
  }
});
