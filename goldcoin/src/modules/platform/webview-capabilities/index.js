"use strict";

// Independent GoldCoin source module. Not loaded by the production page yet.
const { createFeatureModule } = require("../../module-core.js");

module.exports = createFeatureModule({
  "id": "platform.webview-capabilities",
  "group": "platform",
  "title": "WebView capabilities",
  "description": "Counts detected browser capabilities.",
  "action": "count",
  "options": {},
  "test": {
    "input": {
      "values": [
        1,
        2,
        3
      ]
    },
    "expected": 3
  }
});
