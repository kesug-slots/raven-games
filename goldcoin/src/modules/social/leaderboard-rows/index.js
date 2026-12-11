"use strict";

// Independent GoldCoin source module. Not loaded by the production page yet.
const { createFeatureModule } = require("../../module-core.js");

module.exports = createFeatureModule({
  "id": "social.leaderboard-rows",
  "group": "social",
  "title": "Leaderboard rows",
  "description": "Sorts leaderboard values.",
  "action": "sortBy",
  "options": {
    "field": "score"
  },
  "test": {
    "input": {
      "values": [
        {
          "score": 3
        },
        {
          "score": 1
        }
      ]
    },
    "expected": [
      {
        "score": 1
      },
      {
        "score": 3
      }
    ]
  }
});
