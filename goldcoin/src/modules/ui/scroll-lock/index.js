"use strict";

// Independent GoldCoin source module. Not loaded by the production page yet.
const { createFeatureModule } = require("../../module-core.js");

module.exports = createFeatureModule({
  "id": "ui.scroll-lock",
  "group": "ui",
  "title": "Scroll lock",
  "description": "Calculates whether page scrolling should be locked.",
  "action": "toggle",
  "options": {},
  "test": {
    "input": {
      "value": false
    },
    "expected": true
  }
});
