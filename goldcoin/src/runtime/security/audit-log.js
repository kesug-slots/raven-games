/* Small privacy-conscious audit log. Never stores nicknames, save files, or Telegram init data. */
(function (root) {
  'use strict';
  const runtime = root.GoldCoinRuntime || (root.GoldCoinRuntime = {});
  const entries = [];
  const MAX_ENTRIES = 120;
  function record(code, details = {}) {
    const safe = {};
    ['count', 'value', 'threshold', 'field', 'reason', 'severity'].forEach((key) => {
      const value = details && details[key];
      if (typeof value === 'string') safe[key] = value.slice(0, 60);
      else if (typeof value === 'number' && Number.isFinite(value)) safe[key] = value;
      else if (typeof value === 'boolean') safe[key] = value;
    });
    const entry = Object.freeze({ at: Date.now(), code: String(code).slice(0, 48), details: safe });
    entries.push(entry);
    if (entries.length > MAX_ENTRIES) entries.splice(0, entries.length - MAX_ENTRIES);
    runtime.events?.emit('audit:entry', entry);
    return entry;
  }
  function snapshot() { return entries.map((entry) => ({ at: entry.at, code: entry.code, details: { ...entry.details } })); }
  function clear() { entries.length = 0; }
  runtime.audit = Object.freeze({ record, snapshot, clear, size: () => entries.length });
  if (typeof module !== 'undefined' && module.exports) module.exports = runtime.audit;
})(globalThis);
