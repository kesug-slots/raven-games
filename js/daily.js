import { data } from './state.js';
import { DAY_MS } from './utils.js';
import { daySeed, seededRandom, localDay, formatNumber } from './utils.js';
import { dailyMultiplier, levelInfo, perTap } from './progression.js';
import { save } from './storage.js';

export function makeDaily(day) {
  const random = seededRandom(daySeed(`${day}|GOLDCOIN-DAILY-2`));
  const level = Math.max(1, levelInfo().level);
  const scale = dailyMultiplier();
  const tapTarget = Math.floor((55 + random() * 56) * Math.pow(level, 0.12));
  const earnTarget = Math.floor((Math.max(250, perTap() * tapTarget * 7) + random() * 350) * Math.pow(level, 0.15));
  const upgradeTarget = 1 + Math.floor(random() * 3);
  const tasks = [
    {
      id: 'tap', type: 'taps', title: 'Активный старт',
      description: `Сделай ${formatNumber(tapTarget)} нажатий на хомяка.`,
      target: tapTarget, reward: Math.floor((110 + random() * 90) * scale), icon: 'bolt'
    },
    {
      id: 'earn', type: 'earned', title: 'Монетный поток',
      description: `Заработай ${formatNumber(earnTarget)} монет за сегодня.`,
      target: earnTarget, reward: Math.floor((160 + random() * 140) * scale), icon: 'coins'
    },
    {
      id: 'upgrade', type: 'upgrades', title: 'Инвестор',
      description: `Купи ${upgradeTarget} ${upgradeTarget === 1 ? 'улучшение' : 'улучшения'} в центре прокачки.`,
      target: upgradeTarget, reward: Math.floor((190 + random() * 150) * scale), icon: 'trend'
    }
  ];
  return {
    date: day,
    loginReward: Math.floor((280 + random() * 260) * scale),
    loginClaimed: false,
    tasks
  };
}

export function ensureDaily() {
  const day = localDay();
  if (!data.dayStats || data.dayStats.date !== day) {
    data.dayStats = { date: day, taps: 0, earned: 0, upgrades: 0 };
  } else {
    data.dayStats.taps = Math.max(0, Number(data.dayStats.taps) || 0);
    data.dayStats.earned = Math.max(0, Number(data.dayStats.earned) || 0);
    data.dayStats.upgrades = Math.max(0, Number(data.dayStats.upgrades) || 0);
  }
  if (
    !data.dailyTrack || data.dailyTrack.date !== day ||
    typeof data.dailyTrack.loginClaimed !== 'boolean' ||
    !Array.isArray(data.dailyTrack.tasks) || data.dailyTrack.tasks.length !== 3
  ) {
    data.dailyTrack = makeDaily(day);
  }
  save();
}

export function taskProgress(task) {
  const stats = data.dayStats;
  if (task.type === 'taps') return stats.taps;
  if (task.type === 'earned') return stats.earned;
  return stats.upgrades;
}

export function claimLogin({ grantCoins, renderDaily, updateUI, toast, haptic }) {
  ensureDaily();
  const daily = data.dailyTrack;
  if (daily.loginClaimed) {
    toast('Ежедневный подарок уже забран.');
    return;
  }
  daily.loginClaimed = true;
  grantCoins(daily.loginReward, 'Ежедневный подарок');
  const yesterday = new Date(Date.now() - DAY_MS).toLocaleDateString('sv-SE');
  data.streak = data.lastLoginClaim === yesterday ? data.streak + 1 : Math.max(1, data.streak || 0);
  data.lastLoginClaim = localDay();
  renderDaily();
  updateUI();
  save();
  toast('Ежедневный подарок получен!');
  haptic();
}

export function claimTask(id, { grantCoins, renderDaily, updateUI, toast }) {
  ensureDaily();
  const task = data.dailyTrack.tasks.find((item) => item.id === id);
  if (!task || task.claimed) return;
  if (taskProgress(task) < task.target) {
    toast('Задание ещё не выполнено.');
    return;
  }
  task.claimed = true;
  grantCoins(task.reward, 'Награда за задание');
  renderDaily();
  updateUI();
  save();
  toast('Награда за задание получена!');
}
