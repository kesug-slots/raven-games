"use strict";

// Independent GoldCoin source module. Not loaded by the production page yet.
const { createFeatureModule } = require("../../module-core.js");

module.exports = createFeatureModule({
  "id": "platform.platform-snapshot",
  "group": "platform",
  "title": "Platform snapshot",
  "description": "Creates a platform capability snapshot.",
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
