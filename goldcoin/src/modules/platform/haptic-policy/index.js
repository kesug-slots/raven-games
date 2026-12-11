"use strict";

// Independent GoldCoin source module. Not loaded by the production page yet.
const { createFeatureModule } = require("../../module-core.js");

module.exports = createFeatureModule({
  "id": "platform.haptic-policy",
  "group": "platform",
  "title": "Haptic policy",
  "description": "Resolves whether haptic feedback is allowed.",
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
