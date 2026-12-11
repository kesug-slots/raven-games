/* Validates import files before they reach the save normaliser. */
(function (root) {
  'use strict';
  const runtime = root.GoldCoinRuntime || (root.GoldCoinRuntime = {});
  const MAX_IMPORT_BYTES = 2 * 1024 * 1024;
  const numericFields = ['points', 'totalEarned', 'taps', 'xp', 'energy', 'energyMax', 'lastTick', 'streak'];
  function validate(raw, byteLength) {
    const errors = [];
    if (Number.isFinite(byteLength) && byteLength > MAX_IMPORT_BYTES) errors.push('file-too-large');
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) errors.push('not-an-object');
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return { ok: false, errors, maxBytes: MAX_IMPORT_BYTES };
    if (typeof raw.points !== 'number' || !Number.isFinite(raw.points) || raw.points < 0) errors.push('invalid-points');
    if (!raw.profile || typeof raw.profile !== 'object' || Array.isArray(raw.profile)) errors.push('invalid-profile');
    numericFields.forEach((key) => {
      if (raw[key] !== undefined && (typeof raw[key] !== 'number' || !Number.isFinite(raw[key]) || raw[key] < 0)) errors.push('invalid-' + key);
    });
    ['settings', 'stats', 'boost', 'upgradeLevels', 'dayStats'].forEach((key) => {
      if (raw[key] !== undefined && (!raw[key] || typeof raw[key] !== 'object' || Array.isArray(raw[key]))) errors.push('invalid-' + key);
    });
    if (raw.history !== undefined && (!Array.isArray(raw.history) || raw.history.length > 10000)) errors.push('invalid-history');
    if (raw.profile && raw.profile.nickname !== undefined && typeof raw.profile.nickname !== 'string') errors.push('invalid-nickname');
    return { ok: errors.length === 0, errors, maxBytes: MAX_IMPORT_BYTES };
  }
  runtime.saveValidator = Object.freeze({ validate, MAX_IMPORT_BYTES });
  if (typeof module !== 'undefined' && module.exports) module.exports = runtime.saveValidator;
})(globalThis);
