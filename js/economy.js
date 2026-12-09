import { data, tapLocked, setTapLocked } from './state.js';
import { UPGRADE_DEFS } from './config.js';
import { safeNumber, formatNumber, localDay } from './utils.js';
import { save } from './storage.js';
import { autoRate, costFor, energyMax, energyRegen, perTap } from './progression.js';

export function addHistory(text) {
  data.history.unshift({ text, time: Date.now() });
  data.history = data.history.slice(0, 30);
}

export function grantCoins(amount, reason = 'Доход') {
  amount = safeNumber(amount);
  if (!amount) return;
  data.points = Math.min(Number.MAX_VALUE, data.points + amount);
  data.totalEarned = Math.min(Number.MAX_VALUE, data.totalEarned + amount);
  data.xp = Math.min(Number.MAX_VALUE, data.xp + Math.max(1, amount * 0.12));
  if (data.dayStats.date === localDay()) {
    data.dayStats.earned = Math.min(Number.MAX_VALUE, data.dayStats.earned + amount);
  }
  if (reason) addHistory(`${reason} · +${formatNumber(amount)}`);
}

export function tap({ toast, haptic, sound, updateUI, updateDailyProgress }) {
  if (tapLocked || data.energy < 1) {
    toast('Энергия закончилась. Она скоро восстановится.');
    return;
  }
  setTapLocked(true);
  const boostMultiplier = data.boost.until > Date.now() ? 2 : 1;
  const gain = perTap() * boostMultiplier;
  data.energy = Math.max(0, data.energy - 1);
  data.taps += 1;
  data.dayStats.taps += 1;
  grantCoins(gain, 'Нажатие');
  haptic();
  sound();

  const burst = document.getElementById('tapBurst');
  if (burst) {
    burst.textContent = `+${formatNumber(gain)}`;
    burst.classList.remove('pop');
    void burst.offsetWidth;
    burst.classList.add('pop');
  }

  const stage = document.getElementById('tapTarget');
  stage?.classList.add('pressed');
  setTimeout(() => {
    stage?.classList.remove('pressed');
    setTapLocked(false);
  }, 75);
  updateUI();
  updateDailyProgress();
  save();
}

export function buyUpgrade(id, { toast, haptic, sound, updateUI, renderMine, renderHomeSide, renderDaily }) {
  const definition = UPGRADE_DEFS.find((item) => item.id === id);
  if (!definition) return;
  const cost = costFor(id);
  if (data.points < cost) {
    toast('Пока не хватает монет на это улучшение.');
    return;
  }
  data.points -= cost;
  data.upgradeLevels[id] = (data.upgradeLevels[id] || 0) + 1;
  data.dayStats.upgrades += 1;
  addHistory(`Улучшение: ${definition.name} · уровень ${data.upgradeLevels[id]}`);
  updateUI();
  renderMine();
  renderHomeSide();
  renderDaily();
  save();
  haptic();
  sound();
  toast(`${definition.name}: уровень ${formatNumber(data.upgradeLevels[id])}`);
}

export function triggerBoost({ toast, updateUI, save }) {
  const now = Date.now();
  if (data.boost.until > now) {
    toast('Boost уже активен.');
    return;
  }
  if (data.boost.cooldownUntil > now) {
    const left = Math.ceil((data.boost.cooldownUntil - now) / 1000);
    toast(`Boost восстановится через ${left} сек.`);
    return;
  }
  data.boost.until = now + 15_000;
  data.boost.cooldownUntil = now + 60_000;
  toast('Двойной доход активирован на 15 секунд!');
  updateUI();
  save();
}

export function offlineProgress() {
  const now = Date.now();
  const seconds = Math.min(8 * 3600, Math.max(0, (now - data.lastTick) / 1000));
  if (seconds > 1) {
    const earned = autoRate() * seconds;
    if (earned > 0) grantCoins(earned, 'Автоматический доход');
    data.energy = Math.min(energyMax(), data.energy + energyRegen() * seconds);
  }
  data.energy = Math.min(data.energy, energyMax());
  data.lastTick = now;
}
