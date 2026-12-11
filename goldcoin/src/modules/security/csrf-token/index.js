"use strict";

// Independent GoldCoin source module. Not loaded by the production page yet.
const { createFeatureModule } = require("../../module-core.js");

module.exports = createFeatureModule({
  "id": "security.csrf-token",
  "group": "security",
  "title": "Request token",
  "description": "Compares submitted request token values.",
  "action": "equalTokens",
  "options": {},
  "test": {
    "input": {
      "left": "token",
      "right": "token"
    },
    "expected": true
  }
});
