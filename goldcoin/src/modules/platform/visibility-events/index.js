"use strict";

// Independent GoldCoin source module. Not loaded by the production page yet.
const { createFeatureModule } = require("../../module-core.js");

module.exports = createFeatureModule({
  "id": "platform.visibility-events",
  "group": "platform",
  "title": "Visibility events",
  "description": "Checks whether page is visible.",
  "action": "toggle",
  "options": {},
  "test": {
    "input": {
      "value": false
    },
    "expected": true
  }
});
