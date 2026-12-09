/* GoldCoin 2.0.1: classic-script bundle for direct file:// launch. */
(function () {
'use strict';

// ---- state.js ----
let data = null;
let currentTab = 'home';
let saveTimer = 0;
let audioContext = null;
let lastFrame = Date.now();
let tapLocked = false;

function setData(nextData) { data = nextData; }
function setCurrentTab(tab) { currentTab = tab; }
function setSaveTimer(timer) { saveTimer = timer; }
function setAudioContext(context) { audioContext = context; }
function setLastFrame(time) { lastFrame = time; }
function setTapLocked(value) { tapLocked = value; }


// ---- utils.js ----
const DAY_MS = 86_400_000;

const clone = (value) => JSON.parse(JSON.stringify(value));

function safeNumber(value, fallback = 0) {
  const number = Number(value);
  return Number.isFinite(number) && number >= 0 ? number : fallback;
}

function formatNumber(value) {
  let number = Math.max(0, Number(value) || 0);
  if (number < 1_000_000) return Math.floor(number).toLocaleString('ru-RU');

  const units = ['K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc', 'No'];
  let unitIndex = -1;
  while (number >= 1000 && unitIndex < units.length - 1) {
    number /= 1000;
    unitIndex += 1;
  }

  const rounded = number >= 100 ? Math.floor(number) : number >= 10 ? number.toFixed(1) : number.toFixed(2);
  return String(rounded).replace('.', ',') + units[unitIndex];
}

const compactNumber = formatNumber;

function localDay(date = new Date()) {
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');
}

function daySeed(text) {
  let hash = 2166136261;
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function seededRandom(seed) {
  let value = seed >>> 0;
  return () => {
    value += 0x6D2B79F5;
    let next = value;
    next = Math.imul(next ^ (next >>> 15), next | 1);
    next ^= next + Math.imul(next ^ (next >>> 7), next | 61);
    return ((next ^ (next >>> 14)) >>> 0) / 4294967296;
  };
}

function byId(id) {
  return document.getElementById(id);
}


// ---- config.js ----

const STORAGE_KEY = 'kesug_tap_local_v1';
const APP_VERSION = '2.0.0';

const DEFAULT_DATA = {
  profile: { nickname: 'Игрок', avatar: '', createdAt: Date.now() },
  points: 0,
  totalEarned: 0,
  taps: 0,
  xp: 0,
  energy: 1500,
  energyMax: 1500,
  lastTick: Date.now(),
  upgradeLevels: { tapPower: 0, autoMiner: 0, coinMult: 0, energyCapacity: 0, energyRegen: 0 },
  dailyTrack: null,
  dayStats: { date: '', taps: 0, earned: 0, upgrades: 0 },
  boost: { until: 0, cooldownUntil: 0 },
  streak: 0,
  lastLoginClaim: '',
  stats: { totalSeconds: 0, sessions: 0 },
  history: [],
  settings: { sound: false, vibe: true }
};

const UPGRADE_DEFS = [
  {
    id: 'tapPower',
    name: 'Сила нажатия',
    desc: 'Каждое нажатие приносит больше монет.',
    icon: 'bolt',
    base: 35,
    growth: 1.19,
    accent: 'blue',
    effect: (level) => `+${formatNumber(2 * level)} монет за тап`
  },
  {
    id: 'autoMiner',
    name: 'Автоматический майнинг',
    desc: 'Генератор добывает монеты, пока ты занимаешься своими делами.',
    icon: 'trend',
    base: 90,
    growth: 1.205,
    accent: 'purple',
    effect: (level) => `+${formatNumber(level * 0.45)} монет в секунду`
  },
  {
    id: 'coinMult',
    name: 'Множитель дохода',
    desc: 'Увеличивает доход от нажатий и автоматического майнинга.',
    icon: 'coins',
    base: 260,
    growth: 1.235,
    accent: 'gold',
    effect: (level) => `+${(level * 3).toFixed(0)}% к доходу`
  },
  {
    id: 'energyCapacity',
    name: 'Энергобанк',
    desc: 'Увеличивает запас энергии для длинных игровых сессий.',
    icon: 'battery',
    base: 130,
    growth: 1.19,
    accent: 'green',
    effect: (level) => `+${formatNumber(level * 180)} к максимуму энергии`
  },
  {
    id: 'energyRegen',
    name: 'Быстрая зарядка',
    desc: 'Энергия восстанавливается заметно быстрее.',
    icon: 'star',
    base: 180,
    growth: 1.215,
    accent: 'pink',
    effect: (level) => `+${(level * 0.35).toFixed(2)} энергии в секунду`
  }
];

const OLD_UPGRADE_MAP = {
  tapPower: ['hotWater', 'leafPress', 'sugarCrystal'],
  autoMiner: ['autoTea', 'teaDrone'],
  coinMult: ['herbalMix', 'doubleInfuser', 'luckySpoon'],
  energyCapacity: ['thermos', 'porcelain', 'snowKettle'],
  energyRegen: ['steamNozzle', 'autoFilter']
};

const ICON = (name) => `<img class="ui-icon" src="./icons/${name}.svg" alt="" aria-hidden="true">`;


// ---- platform.js ----
const memoryStore = new Map();

const fallbackStorage = {
  getItem(key) { return memoryStore.has(String(key)) ? memoryStore.get(String(key)) : null; },
  setItem(key, value) { memoryStore.set(String(key), String(value)); },
  removeItem(key) { memoryStore.delete(String(key)); },
  clear() { memoryStore.clear(); }
};

function findStorage() {
  try {
    const store = window.localStorage;
    const probe = '__goldcoin_storage_probe__';
    store.setItem(probe, '1');
    store.removeItem(probe);
    return store;
  } catch {
    try {
      const store = window.sessionStorage;
      const probe = '__goldcoin_storage_probe__';
      store.setItem(probe, '1');
      store.removeItem(probe);
      return store;
    } catch {
      return fallbackStorage;
    }
  }
}

const platformStorage = findStorage();
const platformState = { mode: platformStorage === fallbackStorage ? 'memory' : 'local', playable: false };
const platformReady = Promise.resolve(platformState);

function markPlayable() { platformState.playable = true; }


// ---- storage.js ----




function normaliseData(raw) {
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
  next.history = Array.isArray(raw.history) ? raw.history.slice(0, 40) : [];
  return next;
}

function loadData() {
  let raw = null;
  try { raw = JSON.parse(platformStorage.getItem(STORAGE_KEY) || 'null'); } catch { /* Keep a clean default save. */ }
  return normaliseData(raw);
}

function saveNow() {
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

function save() {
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

function initialiseData() { setData(loadData()); }
function replaceData(nextData) { setData(nextData); }


// ---- progression.js ----



function xpTotalForLevel(level) {
  return Math.floor(100 * Math.pow(Math.max(0, level - 1), 1.58));
}

function levelInfo(xp = data.xp) {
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

function leagueFor(level) {
  const leagues = ['Bronze', 'Silver', 'Gold', 'Platinum', 'Diamond', 'Master', 'Legend', 'Mythic', 'Cosmic', 'Eternal', 'Infinite'];
  const index = Math.floor((level - 1) / 10);
  const name = leagues[index] || 'Infinite';
  return index < leagues.length ? name : `${name} ${index - leagues.length + 2}`;
}

function costFor(id) {
  const definition = UPGRADE_DEFS.find((item) => item.id === id);
  if (!definition) return Number.MAX_SAFE_INTEGER;
  const level = data.upgradeLevels[id] || 0;
  const exponent = level * Math.log(definition.growth);
  if (exponent > 700) return Number.MAX_VALUE;
  return Math.max(1, Math.floor(definition.base * Math.exp(exponent)));
}

function multiplier() { return Math.max(1, 1 + (data.upgradeLevels.coinMult || 0) * 0.03); }
function perTap() { return Math.max(1, (1 + (data.upgradeLevels.tapPower || 0) * 2) * multiplier()); }
function autoRate() { return Math.max(0, (data.upgradeLevels.autoMiner || 0) * 0.45 * multiplier()); }
function energyMax() { return Math.max(1500, 1500 + (data.upgradeLevels.energyCapacity || 0) * 180); }
function energyRegen() { return Math.max(1, 3 + (data.upgradeLevels.energyRegen || 0) * 0.35); }
function todayLevel() { return levelInfo(data.xp).level; }
function dailyMultiplier() { return 1 + Math.pow(Math.max(1, todayLevel()), 0.72) * 0.12; }


// ---- daily.js ----





function makeDaily(day) {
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

function ensureDaily() {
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

function taskProgress(task) {
  const stats = data.dayStats;
  if (task.type === 'taps') return stats.taps;
  if (task.type === 'earned') return stats.earned;
  return stats.upgrades;
}

function claimLogin({ grantCoins, renderDaily, updateUI, toast, haptic }) {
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

function claimTask(id, { grantCoins, renderDaily, updateUI, toast }) {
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


// ---- feedback.js ----

function toast(message) {
  const element = document.getElementById('toast');
  if (!element) return;
  element.textContent = message;
  element.classList.add('show');
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => element.classList.remove('show'), 2200);
}

function haptic() {
  if (data.settings.vibe && navigator.vibrate) {
    try { navigator.vibrate(9); } catch { /* Haptics are optional. */ }
  }
}

function sound() {
  if (!data.settings.sound) return;
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    let context = audioContext;
    if (!context || context.state === 'closed') {
      context = new AudioContextClass();
      setAudioContext(context);
    }
    if (context.state === 'suspended') context.resume();
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = 'sine';
    oscillator.frequency.value = 620;
    gain.gain.value = 0.025;
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start();
    gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.08);
    oscillator.stop(context.currentTime + 0.09);
    oscillator.onended = () => { oscillator.disconnect(); gain.disconnect(); };
  } catch { /* Audio is optional and may be blocked until user input. */ }
}


// ---- economy.js ----





function addHistory(text) {
  data.history.unshift({ text, time: Date.now() });
  data.history = data.history.slice(0, 30);
}

function grantCoins(amount, reason = 'Доход') {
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

function tap({ toast, haptic, sound, updateUI, updateDailyProgress }) {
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

function buyUpgrade(id, { toast, haptic, sound, updateUI, renderMine, renderHomeSide, renderDaily }) {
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

function triggerBoost({ toast, updateUI, save }) {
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

function offlineProgress() {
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


// ---- ui.js ----





function updateDailyProgress() {
  if (currentTab !== 'earn' || !data.dailyTrack) return;
  for (const task of data.dailyTrack.tasks) {
    const card = document.querySelector(`[data-task-card="${task.id}"]`);
    if (!card) continue;
    const progress = taskProgress(task);
    const done = progress >= task.target;
    const bar = card.querySelector('.task-progress i');
    const label = card.querySelector('.task-bottom span');
    const button = card.querySelector('.task-claim');
    if (bar) bar.style.width = `${Math.min(1, progress / task.target) * 100}%`;
    if (label) label.textContent = `${formatNumber(Math.min(progress, task.target))} / ${formatNumber(task.target)}`;
    if (button) {
      button.disabled = !done || Boolean(task.claimed);
      button.textContent = task.claimed ? 'Получено' : done ? 'Забрать' : 'В процессе';
    }
  }
}

function renderDaily() {
  const daily = data.dailyTrack;
  byId('dailyRewardPreview').textContent = formatNumber(daily.loginReward);
  byId('dailySideText').textContent = daily.loginClaimed
    ? 'Подарок на сегодня уже получен. Новая награда появится завтра.'
    : 'Твой подарок уже сгенерирован. Забери его сегодня!';
  byId('dailyTitle').textContent = daily.loginClaimed ? 'Подарок получен' : 'Твой подарок готов';
  byId('dailyDescription').textContent = daily.loginClaimed
    ? 'Возвращайся завтра — игра подготовит новую награду.'
    : 'Награда создаётся автоматически каждый новый день.';
  byId('dailyClaimAmount').textContent = `+${formatNumber(daily.loginReward)}`;
  const claimButton = byId('claimDaily');
  claimButton.disabled = daily.loginClaimed;
  claimButton.textContent = daily.loginClaimed ? 'Уже получено' : 'Забрать подарок';
  byId('tasksDate').textContent = new Date().toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' });

  byId('dailyTasks').innerHTML = daily.tasks.map((task) => {
    const progress = taskProgress(task);
    const ratio = Math.min(1, progress / task.target);
    const done = progress >= task.target;
    return `
      <article class="task-card ${task.claimed ? 'claimed' : ''}" data-task-card="${task.id}">
        <div class="task-icon ${task.icon}">${ICON(task.icon)}</div>
        <div class="task-main">
          <div class="task-title-row">
            <h3>${task.title}</h3>
            <span class="task-reward"><span class="coin-dot"></span>+${formatNumber(task.reward)}</span>
          </div>
          <p>${task.description}</p>
          <div class="task-progress"><i style="width:${ratio * 100}%"></i></div>
          <div class="task-bottom">
            <span>${formatNumber(Math.min(progress, task.target))} / ${formatNumber(task.target)}</span>
            <button class="task-claim" type="button" data-claim-task="${task.id}" ${!done || task.claimed ? 'disabled' : ''}>
              ${task.claimed ? 'Получено' : done ? 'Забрать' : 'В процессе'}
            </button>
          </div>
        </div>
      </article>`;
  }).join('');

  const claimed = daily.tasks.filter((task) => task.claimed).length;
  byId('earnDot').classList.toggle('visible', !daily.loginClaimed || claimed < daily.tasks.length);
}

function renderMine() {
  const grid = byId('upgradeGrid');
  grid.innerHTML = UPGRADE_DEFS.map((definition) => {
    const level = data.upgradeLevels[definition.id] || 0;
    const cost = costFor(definition.id);
    const canAfford = data.points >= cost;
    return `
      <article class="upgrade-card">
        <div class="upgrade-card-top">
          <span class="upgrade-art ${definition.accent}">${ICON(definition.icon)}</span>
          <span class="upgrade-level">LVL <b>${formatNumber(level)}</b></span>
        </div>
        <h3>${definition.name}</h3>
        <p>${definition.desc}</p>
        <div class="upgrade-effect">${definition.effect(level)} <span>→</span> ${definition.effect(level + 1)}</div>
        <div class="upgrade-card-bottom">
          <div class="upgrade-price"><span class="coin-dot"></span><b>${formatNumber(cost)}</b></div>
          <button class="buy-button" type="button" data-buy="${definition.id}" ${canAfford ? '' : 'disabled'}>
            Улучшить <svg><use href="#i-arrow"/></svg>
          </button>
        </div>
      </article>`;
  }).join('');
  byId('mineBalance').textContent = formatNumber(data.points);
  byId('mineIncome').textContent = `${formatNumber(autoRate())}/с`;
  byId('totalUpgradeLevels').textContent = formatNumber(Object.values(data.upgradeLevels).reduce((sum, level) => sum + level, 0));
}

function renderHomeSide() {
  const best = UPGRADE_DEFS
    .map((definition) => ({ ...definition, level: data.upgradeLevels[definition.id] || 0, cost: costFor(definition.id) }))
    .sort((a, b) => a.cost - b.cost)[0];
  byId('featuredUpgrade').innerHTML = `
    <div class="featured-upgrade">
      <span class="upgrade-art ${best.accent}">${ICON(best.icon)}</span>
      <div><b>${best.name}</b><small>Уровень ${formatNumber(best.level)} · ${formatNumber(best.cost)} монет</small></div>
    </div>
    <button class="featured-buy" type="button" data-buy="${best.id}" ${data.points >= best.cost ? '' : 'disabled'}>
      Купить за ${formatNumber(best.cost)}
    </button>`;
}

function renderLeaderboard() {
  const bots = [
    ['Nova', 26000], ['Alex', 17900], ['Morgan', 12100], ['Pixel', 8400], ['Orbit', 5100]
  ].map(([name, base], index) => ({
    name,
    points: Math.max(0, Math.floor(base * (1 + Math.log10(todayLevel() + 1) * 0.5) + ((Date.now() / DAY_MS) % 1) * base * 0.08)),
    level: Math.max(1, Math.floor((index + 2) * 2 + todayLevel() * 0.08))
  }));
  bots.push({ name: data.profile.nickname || 'Игрок', points: data.totalEarned, level: todayLevel(), you: true });
  bots.sort((a, b) => b.points - a.points);
  byId('leaderboardList').innerHTML = bots.map((player, index) => `
    <div class="leader-row ${player.you ? 'you' : ''}">
      <span class="leader-place">${String(index + 1).padStart(2, '0')}</span>
      <span class="leader-avatar">${player.you ? '<img src="assets/hamster.webp" alt="">' : String(player.name[0]).toUpperCase()}</span>
      <span class="leader-name"><b>${player.name}</b><small>Уровень ${formatNumber(player.level)}</small></span>
      <strong>${formatNumber(player.points)}</strong>
    </div>`).join('');
}

function updateUI() {
  const level = levelInfo();
  const totalUpgrades = Object.values(data.upgradeLevels).reduce((sum, value) => sum + value, 0);
  const boostActive = data.boost.until > Date.now();
  const cooldown = Math.max(0, data.boost.cooldownUntil - Date.now());

  byId('balance').textContent = formatNumber(data.points);
  byId('perTap').textContent = `+${formatNumber(perTap())}`;
  byId('perHour').textContent = formatNumber(autoRate() * 3600);
  byId('levelStat').textContent = formatNumber(level.level);
  byId('levelNumber').textContent = formatNumber(level.level);
  byId('leagueName').textContent = leagueFor(level.level).toUpperCase();
  byId('xpLabel').textContent = `${formatNumber(level.into)} / ${formatNumber(level.need)} XP`;
  byId('xpFill').style.width = `${level.progress * 100}%`;
  byId('xpRemaining').textContent = `${formatNumber(level.remain)} XP`;
  byId('levelHint').textContent = `До уровня ${formatNumber(level.level + 1)}`;
  byId('rankLevel').textContent = String(level.level).padStart(2, '0');
  byId('rankTitle').textContent = `${leagueFor(level.level)} League`;
  byId('rankSubtitle').textContent = `Уровень ${formatNumber(level.level)} · без максимума`;
  byId('lifetimeEarned').textContent = formatNumber(data.totalEarned);
  byId('lifetimeTaps').textContent = formatNumber(data.taps);
  byId('todayEarned').textContent = `Сегодня +${formatNumber(data.dayStats.earned)}`;
  byId('tapGain').textContent = formatNumber(perTap() * (boostActive ? 2 : 1));
  byId('energyText').textContent = `${formatNumber(data.energy)} / ${formatNumber(energyMax())}`;
  byId('energyFill').style.width = `${Math.min(1, data.energy / energyMax()) * 100}%`;
  byId('energyHint').textContent = `Восстановление: ${energyRegen().toFixed(1)} / сек`;
  byId('boostButton').classList.toggle('boost-active', boostActive);
  byId('boostButton').innerHTML = boostActive
    ? `${ICON('bolt')}<span>Активен</span>`
    : cooldown > 0
      ? `${ICON('star')}<span>${Math.ceil(cooldown / 1000)}с</span>`
      : `${ICON('star')}<span>Boost ×2</span>`;

  const nickname = data.profile.nickname || 'Игрок';
  byId('welcomeName').textContent = nickname;
  byId('avatarGo').textContent = (nickname || 'T')[0].toUpperCase();
  byId('mineBalance').textContent = formatNumber(data.points);
  byId('mineIncome').textContent = `${formatNumber(autoRate())}/с`;
  byId('totalUpgradeLevels').textContent = formatNumber(totalUpgrades);
  byId('profileNickname').textContent = nickname;
  byId('profileLeague').textContent = `${leagueFor(level.level)} League · Уровень ${formatNumber(level.level)}`;
  byId('profileEarned').textContent = formatNumber(data.totalEarned);
  byId('profileTaps').textContent = formatNumber(data.taps);
  byId('profileLevel').textContent = formatNumber(level.level);
  byId('profileUpgrades').textContent = formatNumber(totalUpgrades);
  byId('tapTarget').setAttribute('aria-label', `Нажми на хомяка и получи ${formatNumber(perTap())} монет`);

  document.querySelectorAll('[data-buy]').forEach((button) => {
    const definition = UPGRADE_DEFS.find((item) => item.id === button.dataset.buy);
    if (definition) button.disabled = data.points < costFor(definition.id);
  });
}

function updateDailyClock() {
  const now = new Date();
  const nextDay = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  const seconds = Math.max(0, Math.floor((nextDay - now) / 1000));
  byId('dailyCountdown').textContent = [Math.floor(seconds / 3600), Math.floor((seconds % 3600) / 60), seconds % 60]
    .map((value) => String(value).padStart(2, '0')).join(':');
}

function go(tab) {
  const page = byId(`page-${tab}`);
  if (!page) return;
  setCurrentTab(tab);
  document.querySelectorAll('.page').forEach((item) => item.classList.toggle('active', item === page));
  document.querySelectorAll('.nav-item').forEach((button) => {
    const active = button.dataset.tab === tab;
    button.classList.toggle('active', active);
    if (active) button.setAttribute('aria-current', 'page');
    else button.removeAttribute('aria-current');
  });

  if (tab === 'mine') renderMine();
  if (tab === 'earn') renderDaily();
  if (tab === 'friends') renderLeaderboard();
  if (tab === 'profile') {
    updateUI();
    byId('nicknameInput').value = data.profile.nickname || '';
  }
  window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
}


// ---- app.js ----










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
    if (taskButton) claimTask(taskButton.dataset.claimTask, refreshAfterReward);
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


})();
