"use strict";

// Independent GoldCoin source module. Not loaded by the production page yet.
const { createFeatureModule } = require("../../module-core.js");

module.exports = createFeatureModule({
  "id": "platform.deep-links",
  "group": "platform",
  "title": "Deep links",
  "description": "Checks required deep-link parameters.",
  "action": "required",
  "options": {},
  "test": {
    "input": {
      "fields": [
        "id",
        "name"
      ],
      "record": {
        "id": 1,
        "name": "GoldCoin"
      }
    },
    "expected": true
  }
});
