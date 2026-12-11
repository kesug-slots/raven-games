/* Bounded local transaction ledger used by the live clicker economy. */
(function (root) {
  'use strict';
  const runtime = root.GoldCoinRuntime || (root.GoldCoinRuntime = {});
  const entries = [];
  const LIMIT = 120;
  function add(type, code, amount, balance) {
    const item = Object.freeze({ at: Date.now(), type, code: String(code || 'game').replace(/[^a-z0-9._:-]/gi, '').slice(0, 36), amount, balance });
    entries.push(item);
    if (entries.length > LIMIT) entries.shift();
    runtime.events?.emit('economy:transaction', item);
    return item;
  }
  function recordIncome(code, amount, balance) {
    if (!runtime.rewardPolicy?.isValidReward(amount)) return false;
    add('income', code, amount, balance);
    return true;
  }
  function trySpend(state, cost, code) {
    if (!state || !runtime.rewardPolicy?.canSpend(state.points, cost)) return false;
    state.points = Math.max(0, state.points - cost);
    add('spend', code, cost, state.points);
    return true;
  }
  function snapshot() { return entries.map((entry) => ({ ...entry })); }
  runtime.ledger = Object.freeze({ recordIncome, trySpend, snapshot, size: () => entries.length });
  if (typeof module !== 'undefined' && module.exports) module.exports = runtime.ledger;
})(globalThis);
