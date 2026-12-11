"use strict";

// Independent GoldCoin source module. Not loaded by the production page yet.
const { createFeatureModule } = require("../../module-core.js");

module.exports = createFeatureModule({
  "id": "persistence.record-versioning",
  "group": "persistence",
  "title": "Record versioning",
  "description": "Increments a stored record version.",
  "action": "increment",
  "options": {},
  "test": {
    "input": {
      "value": 4,
      "step": 2
    },
    "expected": 6
  }
});
