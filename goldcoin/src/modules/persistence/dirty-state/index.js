"use strict";

// Independent GoldCoin source module. Not loaded by the production page yet.
const { createFeatureModule } = require("../../module-core.js");

module.exports = createFeatureModule({
  "id": "persistence.dirty-state",
  "group": "persistence",
  "title": "Dirty state",
  "description": "Resolves whether state requires saving.",
  "action": "toggle",
  "options": {},
  "test": {
    "input": {
      "value": false
    },
    "expected": true
  }
});
