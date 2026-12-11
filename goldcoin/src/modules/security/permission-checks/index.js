"use strict";

// Independent GoldCoin source module. Not loaded by the production page yet.
const { createFeatureModule } = require("../../module-core.js");

module.exports = createFeatureModule({
  "id": "security.permission-checks",
  "group": "security",
  "title": "Permission checks",
  "description": "Checks whether a permission is granted.",
  "action": "all",
  "options": {},
  "test": {
    "input": {
      "values": [
        true,
        1,
        "yes"
      ]
    },
    "expected": true
  }
});
