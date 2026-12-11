"use strict";

// Independent GoldCoin source module. Not loaded by the production page yet.
const { createFeatureModule } = require("../../module-core.js");

module.exports = createFeatureModule({
  "id": "persistence.backup-validation",
  "group": "persistence",
  "title": "Backup validation",
  "description": "Checks backup version and data fields.",
  "action": "required",
  "options": {},
  "test": {
    "input": {
      "fields": [
        "id",
        "name"
      ],
      "record": {
        "id": 1,
        "name": "GoldCoin"
      }
    },
    "expected": true
  }
});
