"use strict";

// Independent GoldCoin source module. Not loaded by the production page yet.
const { createFeatureModule } = require("../../module-core.js");

module.exports = createFeatureModule({
  "id": "ui.modal-stack",
  "group": "ui",
  "title": "Modal stack",
  "description": "Counts open modal entries.",
  "action": "count",
  "options": {},
  "test": {
    "input": {
      "values": [
        1,
        2,
        3
      ]
    },
    "expected": 3
  }
});
