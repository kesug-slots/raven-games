"use strict";

// Independent GoldCoin source module. Not loaded by the production page yet.
const { createFeatureModule } = require("../../module-core.js");

module.exports = createFeatureModule({
  "id": "persistence.transaction-queue",
  "group": "persistence",
  "title": "Transaction queue",
  "description": "Counts queued write operations.",
  "action": "count",
  "options": {},
  "test": {
    "input": {
      "values": [
        1,
        2,
        3
      ]
    },
    "expected": 3
  }
});
