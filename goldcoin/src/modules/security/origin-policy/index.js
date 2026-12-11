"use strict";

// Independent GoldCoin source module. Not loaded by the production page yet.
const { createFeatureModule } = require("../../module-core.js");

module.exports = createFeatureModule({
  "id": "security.origin-policy",
  "group": "security",
  "title": "Origin policy",
  "description": "Checks whether an origin is allowed.",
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
