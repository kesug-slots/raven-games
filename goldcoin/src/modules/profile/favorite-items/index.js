"use strict";

// Independent GoldCoin source module. Not loaded by the production page yet.
const { createFeatureModule } = require("../../module-core.js");

module.exports = createFeatureModule({
  "id": "profile.favorite-items",
  "group": "profile",
  "title": "Favorite items",
  "description": "Removes duplicate favorite identifiers.",
  "action": "unique",
  "options": {},
  "test": {
    "input": {
      "values": [
        "a",
        "a",
        "b"
      ]
    },
    "expected": [
      "a",
      "b"
    ]
  }
});
