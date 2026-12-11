"use strict";

// Independent GoldCoin source module. Not loaded by the production page yet.
const { createFeatureModule } = require("../../module-core.js");

module.exports = createFeatureModule({
  "id": "performance.cache-policy",
  "group": "performance",
  "title": "Cache policy",
  "description": "Checks whether an item is fresh.",
  "action": "enabled",
  "options": {},
  "test": {
    "input": {
      "enabled": true,
      "blocked": false
    },
    "expected": true
  }
});
