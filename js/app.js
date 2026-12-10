import { data, lastFrame, setLastFrame } from './state.js';
import { platformReady, markPlayable } from './platform.js';
import { APP_VERSION } from './config.js';
import { byId, localDay } from './utils.js';
import { initialiseData, normaliseData, replaceData, save, saveNow } from './storage.js';
import { autoRate, energyMax, energyRegen } from './progression.js';
import { ensureDaily, claimLogin, claimTask } from './daily.js';
import { buyUpgrade, grantCoins, offlineProgress, tap, triggerBoost } from './economy.js';
import { go, renderDaily, renderHomeSide, renderLeaderboard, renderMine, updateDailyClock, updateDailyProgress, updateUI } from './ui.js';
import { haptic, sound, toast } from './feedback.js';

const refreshAfterReward = { grantCoins, renderDaily, updateUI, toast, haptic };
const upgradeCallbacks = { toast, haptic, sound, updateUI, renderMine, renderHomeSide, renderDaily };
const tapCallbacks = { toast, haptic, sound, updateUI, updateDailyProgress };

function bindEvents() {
  document.addEventListener('click', (event) => {
    const target = event.target instanceof Element ? event.target : event.target?.parentElement;
    if (!target) return;

    const tabButton = target.closest('[data-tab]');
    if (tabButton) {
      go(tabButton.dataset.tab);
      return;
    }

    const upgradeButton = target.closest('[data-buy]');
    if (upgradeButton) {
      buyUpgrade(upgradeButton.dataset.buy, upgradeCallbacks);
      return;
    }

    const taskButton = target.closest('[data-claim-task]');
    if (taskButton) { claimTask(taskButton.dataset.claimTask, refreshAfterReward); return; }
  });

  byId('tapTarget').addEventListener('click', () => tap(tapCallbacks));
  byId('tapButton').addEventListener('click', () => tap(tapCallbacks));
  byId('boostButton').addEventListener('click', () => triggerBoost({ toast, updateUI, save }));
  byId('claimDaily').addEventListener('click', () => claimLogin(refreshAfterReward));
  byId('avatarGo').addEventListener('click', () => go('profile'));

  byId('saveNickname').addEventListener('click', () => {
    data.profile.nickname = byId('nicknameInput').value.trim().slice(0, 20) || 'Игрок';
    save();
    updateUI();
    toast('Имя сохранено');
  });

  byId('soundToggle').addEventListener('change', (event) => {
    data.settings.sound = event.target.checked;
    save();
  });
  byId('vibeToggle').addEventListener('change', (event) => {
    data.settings.vibe = event.target.checked;
    save();
  });
  byId('exportSave').addEventListener('click', exportSave);
  byId('importSave').addEventListener('click', () => byId('importFile').click());
  byId('importFile').addEventListener('change', (event) => {
    const [file] = event.target.files;
    if (file) importSave(file);
    event.target.value = '';
  });

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
      saveNow();
    } else {
      setLastFrame(Date.now());
      updateUI();
    }
  });
  window.addEventListener('pagehide', saveNow);
  window.addEventListener('goldcoin:storage-error', () => toast('Не удалось сохранить прогресс. Проверь свободное место в браузере.'));
}

function exportSave() {
  saveNow();
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = 'goldcoin-save.json';
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function importSave(file) {
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const raw = JSON.parse(reader.result);
      if (!raw || typeof raw.points !== 'number' || !raw.profile) throw new Error('Invalid save');
      replaceData(normaliseData(raw));
      ensureDaily();
      updateUI();
      renderMine();
      renderDaily();
      renderHomeSide();
      toast('Сохранение загружено');
      saveNow();
    } catch {
      toast('Не удалось прочитать это сохранение');
    }
  };
  reader.readAsText(file);
}

function tick() {
  const now = Date.now();
  const delta = Math.min(3, Math.max(0, (now - lastFrame) / 1000));
  setLastFrame(now);

  if (localDay() !== data.dayStats.date) {
    ensureDaily();
    renderDaily();
    renderHomeSide();
    toast('Новые ежедневные награды уже готовы!');
  }

  if (document.visibilityState === 'visible' && delta > 0) {
    const income = autoRate() * delta;
    if (income > 0) grantCoins(income, '');
    data.energy = Math.min(energyMax(), data.energy + energyRegen() * delta);
    if (data.stats) data.stats.totalSeconds += delta;
    updateDailyProgress();
    updateUI();
  }

  updateDailyClock();
  if (now - data.lastTick > 5000) save();
}

async function boot() {
  await platformReady;
  initialiseData();
  ensureDaily();
  offlineProgress();
  data.energyMax = energyMax();
  data.energy = Math.min(data.energy, data.energyMax);
  if (data.stats.sessions === 0) data.stats.sessions = 1;
  data.stats.sessions += 1;

  bindEvents();
  updateUI();
  renderMine();
  renderDaily();
  renderHomeSide();
  renderLeaderboard();
  byId('soundToggle').checked = data.settings.sound;
  byId('vibeToggle').checked = data.settings.vibe;
  updateDailyClock();

  setInterval(tick, 1000);
  setInterval(save, 10_000);
  saveNow();
  markPlayable();
  document.documentElement.dataset.goldcoinVersion = APP_VERSION;
}

boot().catch((error) => {
  console.error('GoldCoin startup failed', error);
  const errorElement = document.createElement('div');
  errorElement.className = 'startup-error';
  errorElement.textContent = 'Не удалось запустить игру. Обнови страницу.';
  document.body.appendChild(errorElement);
});
