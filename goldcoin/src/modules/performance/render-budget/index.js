"use strict";

// Independent GoldCoin source module. Not loaded by the production page yet.
const { createFeatureModule } = require("../../module-core.js");

module.exports = createFeatureModule({
  "id": "performance.render-budget",
  "group": "performance",
  "title": "Render budget",
  "description": "Caps render work to a frame budget.",
  "action": "max",
  "options": {},
  "test": {
    "input": {
      "value": 15,
      "limit": 10
    },
    "expected": 10
  }
});
