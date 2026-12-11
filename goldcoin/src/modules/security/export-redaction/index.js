"use strict";

// Independent GoldCoin source module. Not loaded by the production page yet.
const { createFeatureModule } = require("../../module-core.js");

module.exports = createFeatureModule({
  "id": "security.export-redaction",
  "group": "security",
  "title": "Export redaction",
  "description": "Removes configured private fields.",
  "action": "redact",
  "options": {},
  "test": {
    "input": {
      "record": {
        "name": "player",
        "secret": "x"
      },
      "fields": [
        "secret"
      ]
    },
    "expected": {
      "name": "player"
    }
  }
});
