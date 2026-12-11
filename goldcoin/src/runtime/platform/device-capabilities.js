/* Feature detection without fingerprinting or sending device data anywhere. */
(function (root) {
  'use strict';
  const runtime = root.GoldCoinRuntime || (root.GoldCoinRuntime = {});
  function snapshot() {
    const nav = root.navigator || {};
    const reduced = !!root.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    return Object.freeze({
      online: nav.onLine !== false,
      standalone: !!(root.matchMedia?.('(display-mode: standalone)').matches || nav.standalone),
      telegram: !!root.Telegram?.WebApp,
      coarsePointer: !!root.matchMedia?.('(pointer: coarse)').matches,
      lowPower: (nav.hardwareConcurrency > 0 && nav.hardwareConcurrency <= 4) || (nav.deviceMemory > 0 && nav.deviceMemory <= 4) || reduced,
      serviceWorker: !!nav.serviceWorker
    });
  }
  runtime.device = Object.freeze({ snapshot });
  if (typeof module !== 'undefined' && module.exports) module.exports = runtime.device;
})(globalThis);
