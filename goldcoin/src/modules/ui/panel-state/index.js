"use strict";

// Independent GoldCoin source module. Not loaded by the production page yet.
const { createFeatureModule } = require("../../module-core.js");

module.exports = createFeatureModule({
  "id": "ui.panel-state",
  "group": "ui",
  "title": "Panel state",
  "description": "Toggles a panel state.",
  "action": "toggle",
  "options": {},
  "test": {
    "input": {
      "value": false
    },
    "expected": true
  }
});
