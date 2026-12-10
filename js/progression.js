import { UPGRADE_DEFS } from './config.js';
import { data } from './state.js';
import { safeNumber } from './utils.js';

export function xpTotalForLevel(level) {
  return Math.floor(100 * Math.pow(Math.max(0, level - 1), 1.58));
}

export function levelInfo(xp = data.xp) {
  xp = safeNumber(xp);
  let level = Math.floor(Math.pow(xp / 100, 1 / 1.58)) + 1;
  level = Math.max(1, Math.min(Number.MAX_SAFE_INTEGER, Number.isFinite(level) ? level : Number.MAX_SAFE_INTEGER));
  while (level < Number.MAX_SAFE_INTEGER && xp >= xpTotalForLevel(level + 1)) level += 1;
  while (level > 1 && xp < xpTotalForLevel(level)) level -= 1;
  const from = xpTotalForLevel(level);
  const to = xpTotalForLevel(Math.min(Number.MAX_SAFE_INTEGER, level + 1));
  const need = Math.max(1, to - from);
  return {
    level,
    into: Math.max(0, xp - from),
    need,
    progress: Math.min(1, Math.max(0, (xp - from) / need)),
    remain: Math.max(0, to - xp)
  };
}

export function leagueFor(level) {
  const leagues = ['Bronze', 'Silver', 'Gold', 'Platinum', 'Diamond', 'Master', 'Legend', 'Mythic', 'Cosmic', 'Eternal', 'Infinite'];
  const index = Math.floor((level - 1) / 10);
  const name = leagues[index] || 'Infinite';
  return index < leagues.length ? name : `${name} ${index - leagues.length + 2}`;
}

export function costFor(id) {
  const definition = UPGRADE_DEFS.find((item) => item.id === id);
  if (!definition) return Number.MAX_SAFE_INTEGER;
  const level = data.upgradeLevels[id] || 0;
  const exponent = level * Math.log(definition.growth);
  if (exponent > 700) return Number.MAX_VALUE;
  return Math.max(1, Math.floor(definition.base * Math.exp(exponent)));
}

export function multiplier() { return Math.max(1, 1 + (data.upgradeLevels.coinMult || 0) * 0.03); }
export function perTap() { return Math.max(1, (1 + (data.upgradeLevels.tapPower || 0) * 2) * multiplier()); }
export function autoRate() { return Math.max(0, (data.upgradeLevels.autoMiner || 0) * 0.45 * multiplier()); }
export function energyMax() { return Math.max(1500, 1500 + (data.upgradeLevels.energyCapacity || 0) * 180); }
export function energyRegen() { return Math.max(1, 2.5 + (data.upgradeLevels.energyRegen || 0) * 0.35); }
export function todayLevel() { return levelInfo(data.xp).level; }
export function dailyMultiplier() { return 1 + Math.pow(Math.max(1, todayLevel()), 0.72) * 0.12; }
