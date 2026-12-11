"use strict";

// Independent GoldCoin source module. Not loaded by the production page yet.
const { createFeatureModule } = require("../../module-core.js");

module.exports = createFeatureModule({
  "id": "ui.layout-breakpoints",
  "group": "ui",
  "title": "Layout breakpoints",
  "description": "Selects a breakpoint from viewport width.",
  "action": "selectFirst",
  "options": {},
  "test": {
    "input": {
      "values": [
        null,
        "GoldCoin"
      ]
    },
    "expected": "GoldCoin"
  }
});
