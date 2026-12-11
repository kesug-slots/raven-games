"use strict";

// Independent GoldCoin source module. Not loaded by the production page yet.
const { createFeatureModule } = require("../../module-core.js");

module.exports = createFeatureModule({
  "id": "performance.visibility-pausing",
  "group": "performance",
  "title": "Visibility pausing",
  "description": "Checks whether work should pause.",
  "action": "toggle",
  "options": {},
  "test": {
    "input": {
      "value": false
    },
    "expected": true
  }
});
