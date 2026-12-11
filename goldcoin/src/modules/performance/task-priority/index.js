"use strict";

// Independent GoldCoin source module. Not loaded by the production page yet.
const { createFeatureModule } = require("../../module-core.js");

module.exports = createFeatureModule({
  "id": "performance.task-priority",
  "group": "performance",
  "title": "Task priority",
  "description": "Sorts tasks by priority.",
  "action": "sortBy",
  "options": {
    "field": "priority"
  },
  "test": {
    "input": {
      "values": [
        {
          "priority": 3
        },
        {
          "priority": 1
        }
      ]
    },
    "expected": [
      {
        "priority": 1
      },
      {
        "priority": 3
      }
    ]
  }
});
