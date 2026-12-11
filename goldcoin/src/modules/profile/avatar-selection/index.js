"use strict";

// Independent GoldCoin source module. Not loaded by the production page yet.
const { createFeatureModule } = require("../../module-core.js");

module.exports = createFeatureModule({
  "id": "profile.avatar-selection",
  "group": "profile",
  "title": "Avatar selection",
  "description": "Chooses a valid avatar from available entries.",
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
