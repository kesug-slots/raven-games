"use strict";

// Independent GoldCoin source module. Not loaded by the production page yet.
const { createFeatureModule } = require("../../module-core.js");

module.exports = createFeatureModule({
  "id": "content.news-items",
  "group": "content",
  "title": "News items",
  "description": "Sorts news records by timestamp.",
  "action": "sortBy",
  "options": {
    "field": "timestamp"
  },
  "test": {
    "input": {
      "values": [
        {
          "timestamp": 3
        },
        {
          "timestamp": 1
        }
      ]
    },
    "expected": [
      {
        "timestamp": 1
      },
      {
        "timestamp": 3
      }
    ]
  }
});
