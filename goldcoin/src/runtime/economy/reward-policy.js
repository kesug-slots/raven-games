/* Single policy for positive, finite game rewards. */
(function (root) {
  'use strict';
  const runtime = root.GoldCoinRuntime || (root.GoldCoinRuntime = {});
  function isValidReward(amount) {
    return typeof amount === 'number' && Number.isFinite(amount) && amount > 0;
  }
  function canSpend(balance, cost) {
    return typeof balance === 'number' && Number.isFinite(balance) && balance >= 0 &&
      typeof cost === 'number' && Number.isFinite(cost) && cost > 0 && balance >= cost;
  }
  runtime.rewardPolicy = Object.freeze({ isValidReward, canSpend });
  if (typeof module !== 'undefined' && module.exports) module.exports = runtime.rewardPolicy;
})(globalThis);
