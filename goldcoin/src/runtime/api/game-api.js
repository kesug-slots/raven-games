/* Public, local-first API facade for game systems and future integrations. */
(function (root) {
  'use strict';
  const r = root.GoldCoinRuntime || (root.GoldCoinRuntime = {});
  if (r.registry) {
    [
      ['core.events', r.events], ['security.audit-log', r.audit], ['security.save-validator', r.saveValidator],
      ['security.input-guard', r.inputGuard], ['security.anti-cheat', r.antiCheat],
      ['economy.reward-policy', r.rewardPolicy], ['economy.ledger', r.ledger],
      ['performance.frame-batcher', r.frameBatcher], ['analytics.session-metrics', r.metrics],
      ['persistence.import-migrations', r.migrations], ['platform.device-capabilities', r.device],
      ['platform.telegram-bridge', r.telegram], ['platform.pwa-controller', r.pwa]
    ].forEach(([name, moduleApi]) => {
      if (moduleApi && !r.registry.get(name)) r.registry.register(name, moduleApi);
    });
  }
  const api = Object.freeze({
    version: '3.1.3',
    events: r.events,
    economy: Object.freeze({
      canGrant: (amount) => !!r.rewardPolicy?.isValidReward(amount),
      trySpend: (state, cost, code) => r.ledger?.trySpend(state, cost, code) || false,
      recordIncome: (code, amount, balance) => r.ledger?.recordIncome(code, amount, balance) || false,
      ledger: () => r.ledger?.snapshot() || []
    }),
    security: Object.freeze({
      validateSave: (raw, bytes) => r.saveValidator?.validate(raw, bytes) || { ok: false, errors: ['validator-unavailable'] },
      prepareImport: (raw) => r.migrations?.prepareImport(raw),
      recordTap: (at) => r.antiCheat?.recordTap(at) || { flagged: false, count: 0 },
      inspectState: (state) => r.antiCheat?.inspectState(state) || { ok: true },
      report: () => r.antiCheat?.report() || { suspiciousEvents: 0 },
      nickname: (value) => r.inputGuard?.nickname(value) || 'Игрок'
    }),
    performance: Object.freeze({ schedule: (key, fn) => r.frameBatcher?.schedule(key, fn) || false }),
    metrics: Object.freeze({ recordTap: () => r.metrics?.recordTap(), recordIncome: () => r.metrics?.recordIncome(), snapshot: () => r.metrics?.snapshot() || {} }),
    platform: Object.freeze({ device: () => r.device?.snapshot() || {}, telegram: r.telegram, pwa: r.pwa }),
    diagnostics: Object.freeze({ audit: () => r.audit?.snapshot() || [], modules: () => r.registry?.list() || [] })
  });
  root.GoldCoinAPI = api;
  r.events?.emit('runtime:ready', { version: api.version });
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(globalThis);
