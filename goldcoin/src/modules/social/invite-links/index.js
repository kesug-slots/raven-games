"use strict";

// Independent GoldCoin source module. Not loaded by the production page yet.
const { createFeatureModule } = require("../../module-core.js");

module.exports = createFeatureModule({
  "id": "social.invite-links",
  "group": "social",
  "title": "Invite links",
  "description": "Checks required invite link fields.",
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
