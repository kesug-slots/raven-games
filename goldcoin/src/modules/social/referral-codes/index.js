"use strict";

// Independent GoldCoin source module. Not loaded by the production page yet.
const { createFeatureModule } = require("../../module-core.js");

module.exports = createFeatureModule({
  "id": "social.referral-codes",
  "group": "social",
  "title": "Referral codes",
  "description": "Normalizes referral codes.",
  "action": "sanitizeKey",
  "options": {},
  "test": {
    "input": {
      "value": " Gold Coin / Tap! "
    },
    "expected": "gold-coin-tap"
  }
});
