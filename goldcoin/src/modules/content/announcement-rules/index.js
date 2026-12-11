"use strict";

// Independent GoldCoin source module. Not loaded by the production page yet.
const { createFeatureModule } = require("../../module-core.js");

module.exports = createFeatureModule({
  "id": "content.announcement-rules",
  "group": "content",
  "title": "Announcement rules",
  "description": "Checks announcement start and end windows.",
  "action": "all",
  "options": {},
  "test": {
    "input": {
      "values": [
        true,
        1,
        "yes"
      ]
    },
    "expected": true
  }
});
