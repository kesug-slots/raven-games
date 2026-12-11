/* Local, in-memory metrics; no analytics endpoint or personal data collection. */
(function (root) {
  'use strict';
  const runtime = root.GoldCoinRuntime || (root.GoldCoinRuntime = {});
  const startedAt = Date.now();
  let taps = 0, incomeEvents = 0, errors = 0;
  function recordTap() { taps += 1; }
  function recordIncome() { incomeEvents += 1; }
  function recordError() { errors += 1; }
  function snapshot() { return { startedAt, uptimeMs: Math.max(0, Date.now() - startedAt), taps, incomeEvents, errors }; }
  runtime.metrics = Object.freeze({ recordTap, recordIncome, recordError, snapshot });
  if (typeof module !== 'undefined' && module.exports) module.exports = runtime.metrics;
})(globalThis);
