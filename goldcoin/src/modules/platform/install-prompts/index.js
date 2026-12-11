"use strict";

// Independent GoldCoin source module. Not loaded by the production page yet.
const { createFeatureModule } = require("../../module-core.js");

module.exports = createFeatureModule({
  "id": "platform.install-prompts",
  "group": "platform",
  "title": "Install prompts",
  "description": "Resolves install prompt availability.",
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
