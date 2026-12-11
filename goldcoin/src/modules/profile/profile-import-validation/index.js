"use strict";

// Independent GoldCoin source module. Not loaded by the production page yet.
const { createFeatureModule } = require("../../module-core.js");

module.exports = createFeatureModule({
  "id": "profile.profile-import-validation",
  "group": "profile",
  "title": "Profile import validation",
  "description": "Checks whether required profile fields exist.",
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
