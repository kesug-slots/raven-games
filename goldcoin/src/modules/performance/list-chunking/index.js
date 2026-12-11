"use strict";

// Independent GoldCoin source module. Not loaded by the production page yet.
const { createFeatureModule } = require("../../module-core.js");

module.exports = createFeatureModule({
  "id": "performance.list-chunking",
  "group": "performance",
  "title": "List chunking",
  "description": "Calculates a bounded chunk window.",
  "action": "window",
  "options": {},
  "test": {
    "input": {
      "total": 100,
      "start": 10,
      "size": 20
    },
    "expected": {
      "start": 10,
      "end": 30,
      "total": 100
    }
  }
});
