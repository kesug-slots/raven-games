"use strict";

// Independent GoldCoin source module. Not loaded by the production page yet.
const { createFeatureModule } = require("../../module-core.js");

module.exports = createFeatureModule({
  "id": "persistence.persistence-events",
  "group": "persistence",
  "title": "Persistence events",
  "description": "Combines persistence change flags.",
  "action": "any",
  "options": {},
  "test": {
    "input": {
      "values": [
        false,
        0,
        true
      ]
    },
    "expected": true
  }
});
