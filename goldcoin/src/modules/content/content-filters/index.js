"use strict";

// Independent GoldCoin source module. Not loaded by the production page yet.
const { createFeatureModule } = require("../../module-core.js");

module.exports = createFeatureModule({
  "id": "content.content-filters",
  "group": "content",
  "title": "Content filters",
  "description": "Filters entries by enabled state.",
  "action": "enabled",
  "options": {},
  "test": {
    "input": {
      "enabled": true,
      "blocked": false
    },
    "expected": true
  }
});
