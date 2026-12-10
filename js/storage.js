import { DEFAULT_DATA, OLD_UPGRADE_MAP, STORAGE_KEY } from './config.js';
import { data, setData, saveTimer, setSaveTimer } from './state.js';
import { clone, safeNumber } from './utils.js';
import { platformStorage } from './platform.js';

export function normaliseData(raw) {
  if (!raw || typeof raw !== 'object') return clone(DEFAULT_DATA);

  const next = { ...clone(DEFAULT_DATA), ...raw };
  next.profile = { ...DEFAULT_DATA.profile, ...(raw.profile || {}) };
  next.settings = { ...DEFAULT_DATA.settings, ...(raw.settings || {}) };
  next.stats = { ...DEFAULT_DATA.stats, ...(raw.stats || {}) };

  const oldUpgrades = raw.upgrades || {};
  next.upgradeLevels = { ...DEFAULT_DATA.upgradeLevels, ...(raw.upgradeLevels || {}) };
  for (const [key, fields] of Object.entries(OLD_UPGRADE_MAP)) {
    if (raw.upgradeLevels && Object.prototype.hasOwnProperty.call(raw.upgradeLevels, key)) continue;
    const oldTotal = fields.reduce((sum, field) => sum + safeNumber(oldUpgrades[field]), 0);
    if (oldTotal) next.upgradeLevels[key] = oldTotal;
  }

  for (const key of Object.keys(DEFAULT_DATA.upgradeLevels)) {
    next.upgradeLevels[key] = Math.max(0, Math.floor(safeNumber(next.upgradeLevels[key])));
  }
  next.points = safeNumber(next.points);
  next.totalEarned = safeNumber(next.totalEarned);
  next.taps = safeNumber(next.taps);
  next.xp = safeNumber(raw.xp, Math.floor(next.totalEarned * 0.12));
  next.energyMax = safeNumber(next.energyMax, 1500);
  next.energy = safeNumber(next.energy, 1500);
  next.lastTick = safeNumber(next.lastTick, Date.now());
  next.dayStats = raw.dayStats && typeof raw.dayStats === 'object' ? raw.dayStats : clone(DEFAULT_DATA.dayStats);
  next.boost = { ...DEFAULT_DATA.boost, ...(raw.boost || {}) };
  const empire = raw.empire && typeof raw.empire === 'object' ? raw.empire : {};
  next.empire = { ...clone(DEFAULT_DATA.empire), ...empire };
  next.empire.buildings = { ...DEFAULT_DATA.empire.buildings, ...(empire.buildings || {}) };
  for (const key of Object.keys(DEFAULT_DATA.empire.buildings)) next.empire.buildings[key] = Math.max(0, Math.floor(safeNumber(next.empire.buildings[key])));
  next.empire.helper = Math.max(0, Math.floor(safeNumber(next.empire.helper)));
  next.empire.lab = Math.max(0, Math.floor(safeNumber(next.empire.lab)));
  next.empire.ore = safeNumber(next.empire.ore);
  next.empire.vault = { ...DEFAULT_DATA.empire.vault, ...(empire.vault || {}) };
  next.empire.vault.balance = safeNumber(next.empire.vault.balance);
  next.empire.expedition = { ...DEFAULT_DATA.empire.expedition, ...(empire.expedition || {}) };
  next.empire.mini = { ...DEFAULT_DATA.empire.mini, ...(empire.mini || {}) };
  next.empire.achievements = Array.isArray(empire.achievements) ? empire.achievements : [];
  next.empire.marketRate = Math.max(1, safeNumber(next.empire.marketRate, 12));
  next.history = Array.isArray(raw.history) ? raw.history.slice(0, 40) : [];
  return next;
}

export function loadData() {
  let raw = null;
  try { raw = JSON.parse(platformStorage.getItem(STORAGE_KEY) || 'null'); } catch { /* Keep a clean default save. */ }
  return normaliseData(raw);
}

export function saveNow() {
  if (!data) return;
  clearTimeout(saveTimer);
  setSaveTimer(0);
  data.lastTick = Date.now();
  try {
    platformStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (error) {
    console.warn('GoldCoin could not save progress:', error);
  }
}

export function save() {
  if (!data || saveTimer) return;
  const timer = setTimeout(() => {
    setSaveTimer(0);
    if (!data) return;
    data.lastTick = Date.now();
    try {
      platformStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (error) {
      console.warn('GoldCoin could not save progress:', error);
      window.dispatchEvent(new CustomEvent('goldcoin:storage-error'));
    }
  }, 180);
  setSaveTimer(timer);
}

export function initialiseData() { setData(loadData()); }
export function replaceData(nextData) { setData(nextData); }
