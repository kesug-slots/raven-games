/* Cleans unsafe object keys and preserves legacy save shapes for normaliseData(). */
(function (root) {
  'use strict';
  const runtime = root.GoldCoinRuntime || (root.GoldCoinRuntime = {});
  const blocked = new Set(['__proto__', 'prototype', 'constructor']);
  function clean(value, depth = 0) {
    if (depth > 24) throw new Error('Save nesting limit exceeded');
    if (Array.isArray(value)) return value.slice(0, 10000).map((item) => clean(item, depth + 1));
    if (!value || typeof value !== 'object') return value;
    const result = {};
    Object.keys(value).forEach((key) => {
      if (!blocked.has(key)) result[key] = clean(value[key], depth + 1);
    });
    return result;
  }
  function prepareImport(raw) {
    const migrated = clean(raw);
    if (!migrated.profile || typeof migrated.profile !== 'object') migrated.profile = { nickname: 'Игрок' };
    if (!migrated.settings || typeof migrated.settings !== 'object') migrated.settings = {};
    return migrated;
  }
  runtime.migrations = Object.freeze({ prepareImport });
  if (typeof module !== 'undefined' && module.exports) module.exports = runtime.migrations;
})(globalThis);
