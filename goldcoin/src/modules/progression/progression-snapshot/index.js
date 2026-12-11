"use strict";

// Independent GoldCoin source module. Not loaded by the production page yet.
const { createFeatureModule } = require("../../module-core.js");

module.exports = createFeatureModule({
  "id": "progression.progression-snapshot",
  "group": "progression",
  "title": "Progression snapshot",
  "description": "Creates a normalized progression snapshot.",
  "action": "merge",
  "options": {},
  "test": {
    "input": {
      "base": {
        "a": 1
      },
      "patch": {
        "b": 2
      }
    },
    "expected": {
      "a": 1,
      "b": 2
    }
  }
});
