"use strict";

// Independent GoldCoin source module. Not loaded by the production page yet.
const { createFeatureModule } = require("../../module-core.js");

module.exports = createFeatureModule({
  "id": "ui.button-state",
  "group": "ui",
  "title": "Button state",
  "description": "Resolves enabled state from busy and disabled flags.",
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
