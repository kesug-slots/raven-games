/* Coalesces same-key UI jobs to at most one callback per animation frame. */
(function (root) {
  'use strict';
  const runtime = root.GoldCoinRuntime || (root.GoldCoinRuntime = {});
  const pending = new Map();
  let scheduled = false;
  function schedule(key, callback) {
    if (typeof callback !== 'function') return false;
    const id = String(key);
    pending.set(id, callback);
    if (!scheduled) {
      scheduled = true;
      const flush = () => {
        scheduled = false;
        const jobs = [...pending.values()];
        pending.clear();
        jobs.forEach((job) => { try { job(); } catch (error) { console.error('[GoldCoin frame batch]', error); } });
      };
      if (typeof root.requestAnimationFrame === 'function') root.requestAnimationFrame(flush);
      else root.setTimeout(flush, 16);
    }
    return true;
  }
  function cancel(key) { return pending.delete(String(key)); }
  runtime.frameBatcher = Object.freeze({ schedule, cancel, pending: () => pending.size });
  if (typeof module !== 'undefined' && module.exports) module.exports = runtime.frameBatcher;
})(globalThis);
