/* Client-side anomaly detection only. It never bans or blocks normal taps. */
(function (root) {
  'use strict';
  const runtime = root.GoldCoinRuntime || (root.GoldCoinRuntime = {});
  const tapTimes = [];
  let lastSignalAt = 0;
  let suspiciousEvents = 0;
  let lastSignal = null;
  const WINDOW_MS = 1000;
  const TAP_WARNING_THRESHOLD = 65;
  function signal(code, details = {}) {
    suspiciousEvents += 1;
    lastSignalAt = Date.now();
    lastSignal = code;
    runtime.audit?.record(code, details);
    runtime.events?.emit('security:signal', { code, details, at: lastSignalAt });
  }
  function recordTap(timestamp = Date.now()) {
    const now = Number(timestamp);
    if (!Number.isFinite(now)) { signal('tap-invalid-timestamp'); return { flagged: true, count: tapTimes.length }; }
    while (tapTimes.length && now - tapTimes[0] > WINDOW_MS) tapTimes.shift();
    tapTimes.push(now);
    if (tapTimes.length > TAP_WARNING_THRESHOLD && now - lastSignalAt > 8000) {
      signal('tap-rate-anomaly', { count: tapTimes.length, threshold: TAP_WARNING_THRESHOLD, severity: 'observe' });
    }
    return { flagged: tapTimes.length > TAP_WARNING_THRESHOLD, count: tapTimes.length };
  }
  function inspectState(state) {
    if (!state || typeof state !== 'object') return { ok: false, reason: 'missing-state' };
    const numeric = ['points', 'totalEarned', 'taps', 'energy', 'energyMax'];
    for (const field of numeric) {
      if (typeof state[field] !== 'number' || !Number.isFinite(state[field]) || state[field] < 0) {
        signal('state-invariant-' + field, { field, severity: 'high' });
        return { ok: false, reason: field };
      }
    }
    if (state.energy > state.energyMax + 0.01) {
      signal('state-energy-over-cap', { value: state.energy, threshold: state.energyMax, severity: 'high' });
      return { ok: false, reason: 'energy-over-cap' };
    }
    return { ok: true };
  }
  function report() { return { suspiciousEvents, lastSignal, lastSignalAt, tapsInLastSecond: tapTimes.length, policy: 'observe-only' }; }
  runtime.antiCheat = Object.freeze({ recordTap, inspectState, report, TAP_WARNING_THRESHOLD });
  if (typeof module !== 'undefined' && module.exports) module.exports = runtime.antiCheat;
})(globalThis);
