/* GoldCoin 3.1.1: optimized modular classic-script bundle. */
(function () {
'use strict';

// ---- state.js ----
let data = null;
let currentTab = 'home';
let saveTimer = 0;
let audioContext = null;
let lastFrame = Date.now();
let tapUiFrame = 0;
let lastEnergyNoticeAt = 0;
let lastTapHapticAt = 0;
let lastTapSoundAt = 0;
function studioNumber(key, fallback, min, max) { const n = Number(window.GoldCoinStudioConfig?.gameplay?.[key]); return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback; }
function tapEnergyCost() { return studioNumber('energyCost', 4, 0, 20); }

function setData(nextData) { data = nextData; }
function setCurrentTab(tab) { currentTab = tab; }
function setSaveTimer(timer) { saveTimer = timer; }
function setAudioContext(context) { audioContext = context; }
function setLastFrame(time) { lastFrame = time; }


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
const APP_VERSION = '3.1.3';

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
  schemaVersion: 2,
  settings: { sound: false, vibe: true },
  empire: { buildings: { mine: 0, factory: 0, bank: 0 }, helper: 0, lab: 0, prestige: 0, coinSkin: 'classic', ore: 0, vault: { balance: 0, lastAt: Date.now() }, chestDay: '', expedition: { sentAt: 0, completed: false }, marketDay: '', marketRate: 12, mini: { until: 0, taps: 0, best: 0, attemptsDay: '' }, achievements: [] }
};

const UPGRADE_DEFS = (window.GoldCoinDatabase && window.GoldCoinDatabase.items || []).map((item) => ({
  id: item.id, name: item.name, desc: item.description, icon: item.icon,
  base: item.baseCost, growth: item.growth, accent: item.accent,
  effect: (level) => {
    switch (item.effectType) {
      case 'tap_bonus': return `+${formatNumber(item.effectPerLevel * level)} монет за тап`;
      case 'coins_per_second': return `+${formatNumber(item.effectPerLevel * level)} монет в секунду`;
      case 'income_percent': return `+${(item.effectPerLevel * level).toFixed(0)}% к доходу`;
      case 'energy_capacity': return `+${formatNumber(item.effectPerLevel * level)} к максимуму энергии`;
      case 'energy_regen': return `+${(item.effectPerLevel * level).toFixed(2)} энергии в секунду`;
      default: return '';
    }
  }
}));

const OLD_UPGRADE_MAP = {
  tapPower: ['hotWater', 'leafPress', 'sugarCrystal'],
  autoMiner: ['autoTea', 'teaDrone'],
  coinMult: ['herbalMix', 'doubleInfuser', 'luckySpoon'],
  energyCapacity: ['thermos', 'porcelain', 'snowKettle'],
  energyRegen: ['steamNozzle', 'autoFilter']
};

const ICON = (name) => `<img class="ui-icon" src="./goldcoin/icons/${name}.svg" alt="" aria-hidden="true">`;

function paintAvatar(element, avatar, fallback) {
  if (!element) return;
  element.replaceChildren();
  if (typeof avatar === 'string' && avatar.length <= 220000 && /^data:image\/(?:webp|png|jpeg);base64,/i.test(avatar)) {
    const image = document.createElement('img');
    image.src = avatar; image.alt = 'Аватар игрока'; image.draggable = false;
    element.appendChild(image); element.classList.add('has-avatar');
  } else {
    element.classList.remove('has-avatar'); element.textContent = fallback || 'И';
  }
}

async function compressAvatar(file) {
  if (!file || !file.type || !file.type.startsWith('image/')) throw new Error('Выбери изображение.');
  if (file.size > 8 * 1024 * 1024) throw new Error('Файл слишком большой. Максимум 8 МБ.');
  const sourceUrl = URL.createObjectURL(file);
  try {
    const image = new Image(); image.src = sourceUrl;
    await new Promise((resolve, reject) => { image.onload = resolve; image.onerror = reject; });
    const maxSide = 320, scale = Math.min(1, maxSide / Math.max(image.naturalWidth, image.naturalHeight));
    const canvas = document.createElement('canvas'); canvas.width = Math.max(1, Math.round(image.naturalWidth * scale)); canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
    const context = canvas.getContext('2d', { alpha: false });
    if (!context) throw new Error('Не удалось обработать изображение.');
    context.fillStyle = '#182334'; context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/webp', .82));
    if (!blob) throw new Error('Не удалось сжать изображение.');
    if (blob.size > 180 * 1024) throw new Error('Изображение не удалось достаточно сжать. Попробуй другое фото.');
    return await new Promise((resolve, reject) => { const reader = new FileReader(); reader.onload = () => resolve(reader.result); reader.onerror = reject; reader.readAsDataURL(blob); });
  } finally { URL.revokeObjectURL(sourceUrl); }
}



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
  const empire = raw.empire && typeof raw.empire === 'object' ? raw.empire : {};
  next.empire = { ...clone(DEFAULT_DATA.empire), ...empire };
  next.empire.buildings = { ...DEFAULT_DATA.empire.buildings, ...(empire.buildings || {}) };
  for (const key of Object.keys(DEFAULT_DATA.empire.buildings)) next.empire.buildings[key] = Math.max(0, Math.floor(safeNumber(next.empire.buildings[key])));
  next.empire.helper = Math.max(0, Math.floor(safeNumber(next.empire.helper))); next.empire.lab = Math.max(0, Math.floor(safeNumber(next.empire.lab))); next.empire.prestige = Math.max(0,Math.floor(safeNumber(next.empire.prestige))); next.empire.coinSkin=['classic','copper','silver','gold','diamond'].includes(empire.coinSkin)?empire.coinSkin:'classic'; next.empire.ore = safeNumber(next.empire.ore);
  next.empire.vault = { ...DEFAULT_DATA.empire.vault, ...(empire.vault || {}) }; next.empire.vault.balance = safeNumber(next.empire.vault.balance);
  next.empire.expedition = { ...DEFAULT_DATA.empire.expedition, ...(empire.expedition || {}) }; next.empire.mini = { ...DEFAULT_DATA.empire.mini, ...(empire.mini || {}) };
  next.empire.achievements = Array.isArray(empire.achievements) ? empire.achievements : []; next.empire.marketRate = Math.max(1, safeNumber(next.empire.marketRate, 12));
  next.history = Array.isArray(raw.history) ? raw.history.slice(0, 40) : [];
  next.schemaVersion = 2; // v1 -> v2: additive defaults only; preserve all existing progress
  return next;
}

function loadData() {
  let raw = null;
  try { raw = JSON.parse(platformStorage.getItem(STORAGE_KEY) || 'null'); } catch { /* Keep a clean default save. */ }
  return normaliseData(raw);
}


function preserveRollingBackup() {
  try {
    const last = Number(platformStorage.getItem(STORAGE_KEY + '_backup_time') || 0);
    if (Date.now() - last < 60000) return;
    const previous = platformStorage.getItem(STORAGE_KEY);
    if (previous) { platformStorage.setItem(STORAGE_KEY + '_backup', previous); platformStorage.setItem(STORAGE_KEY + '_backup_time', String(Date.now())); }
  } catch (_) { /* A backup must never prevent the main save. */ }
}

function saveNow() {
  if (!data) return;
  clearTimeout(saveTimer);
  setSaveTimer(0);
  data.lastTick = Date.now();
  try {
    preserveRollingBackup();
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
      preserveRollingBackup();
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
  const record = window.GoldCoinDatabase && window.GoldCoinDatabase.level(level);
  return record ? record.xpRequiredTotal : Math.floor(100 * Math.pow(Math.max(0, level - 1), 1.58));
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
function perTap() { return Math.max(1, (1 + (data.upgradeLevels.tapPower || 0) * 2) * multiplier() * studioNumber('tapMultiplier', 1, .25, 5)); }
function autoRate() { return Math.max(0, (data.upgradeLevels.autoMiner || 0) * 0.45 * multiplier()); }
function energyMax() { return Math.max(1500, (1500 + (data.upgradeLevels.energyCapacity || 0) * 180) * studioNumber('energyCapacity', 1, 1, 4)); }
function energyRegen() { return Math.max(.25, (2.5 + (data.upgradeLevels.energyRegen || 0) * 0.35) * studioNumber('regenMultiplier', 1, .25, 4)); }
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
  const questDB = window.GoldCoinDatabase;
  const taskFrom = (id, target, reward) => {
    const q = questDB && questDB.quest(id);
    if (!q) return null;
    const plural = target === 1 ? 'улучшение' : 'улучшения';
    return { id:q.id, type:q.type, title:q.title,
      description:q.descriptionTemplate.replace('{target}', formatNumber(target)).replace('{plural}', plural),
      target, reward, icon:q.icon };
  };
  const tasks = [
    taskFrom('tap', tapTarget, Math.floor((110 + random() * 90) * scale)),
    taskFrom('earn', earnTarget, Math.floor((160 + random() * 140) * scale)),
    taskFrom('upgrade', upgradeTarget, Math.floor((190 + random() * 150) * scale))
  ].filter(Boolean);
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
  if (data.settings.vibe) window.GoldCoinAPI?.platform?.telegram?.haptic('light');
  if (data.settings.vibe && navigator.vibrate) {
    try { navigator.vibrate(9); } catch { /* Haptics are optional. */ }
  }
}

function sound() {
  if (!data.settings.sound) return;
  if (window.GoldCoinAudio && window.GoldCoinAudio.enabled) {
    if (window.GoldCoinAudio.play('tap')) return;
  }
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    let context = audioContext;
    if (!context || context.state === 'closed') { context = new AudioContextClass(); setAudioContext(context); }
    if (context.state === 'suspended') context.resume();
    const oscillator = context.createOscillator(), gain = context.createGain();
    oscillator.type = 'sine'; oscillator.frequency.value = 620; gain.gain.value = 0.025;
    oscillator.connect(gain); gain.connect(context.destination); oscillator.start();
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
  if (!amount || (window.GoldCoinAPI && !window.GoldCoinAPI.economy.canGrant(amount))) return;
  data.points = Math.min(Number.MAX_VALUE, data.points + amount);
  window.GoldCoinAPI?.economy?.recordIncome(reason || 'game-reward', amount, data.points);
  window.GoldCoinAPI?.metrics?.recordIncome();
  data.totalEarned = Math.min(Number.MAX_VALUE, data.totalEarned + amount);
  data.xp = Math.min(Number.MAX_VALUE, data.xp + Math.max(1, amount * 0.12));
  if (data.dayStats.date === localDay()) {
    data.dayStats.earned = Math.min(Number.MAX_VALUE, data.dayStats.earned + amount);
  }
  if (reason) addHistory(`${reason} · +${formatNumber(amount)}`);
}

function tap({ toast, haptic, sound, updateUI, updateDailyProgress }) {
  // Only actual energy is checked here. Fast consecutive taps are never treated as low energy.
  if (!Number.isFinite(Number(data.energy)) || Number(data.energy) < tapEnergyCost()) {
    const now = Date.now();
    if (now - lastEnergyNoticeAt >= 1400) {
      toast('Энергия закончилась. Она скоро восстановится.');
      lastEnergyNoticeAt = now;
    }
    return;
  }

  const now = Date.now();
  window.GoldCoinAPI?.security?.recordTap(now);
  window.GoldCoinAPI?.metrics?.recordTap();
  const boostMultiplier = data.boost.until > now ? studioNumber('boostMultiplier', 2, 1, 5) : 1;
  const gain = perTap() * boostMultiplier;
  data.energy = Math.max(0, Number(data.energy) - tapEnergyCost());
  data.taps += 1;
  data.dayStats.taps += 1;
  // Individual taps do not flood the history feed with identical entries.
  grantCoins(gain);

  // Rate-limit optional feedback on very fast tap sequences.
  if (now - lastTapHapticAt >= 55) {
    haptic();
    lastTapHapticAt = now;
  }
  if (now - lastTapSoundAt >= 85) {
    sound();
    lastTapSoundAt = now;
  }

  // Update visible counters once per animation frame, even when many taps arrive together.
  if (!tapUiFrame) {
    tapUiFrame = 1;
    const flushTapUI = () => {
      tapUiFrame = 0;
      updateUI();
      updateDailyProgress();
    };
    if (!window.GoldCoinAPI?.performance?.schedule('tap-ui', flushTapUI)) requestAnimationFrame(flushTapUI);
  }
  save();
}

function buyUpgrade(id, { toast, haptic, sound, updateUI, renderMine, renderHomeSide, renderDaily }) {
  const definition = UPGRADE_DEFS.find((item) => item.id === id);
  if (!definition) return;
  const cost = costFor(id);
  const spent = window.GoldCoinAPI
    ? window.GoldCoinAPI.economy.trySpend(data, cost, `upgrade:${id}`)
    : (data.points >= cost ? (data.points -= cost, true) : false);
  if (!spent) {
    toast('Пока не хватает монет на это улучшение.');
    return;
  }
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
      <span class="leader-avatar">${player.you ? '<img src="goldcoin/assets/hamster.webp" alt="">' : String(player.name[0]).toUpperCase()}</span>
      <span class="leader-name"><b>${player.name}</b><small>Уровень ${formatNumber(player.level)}</small></span>
      <strong>${formatNumber(player.points)}</strong>
    </div>`).join('');
}

let upgradeButtonCache = null;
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
  paintAvatar(byId('avatarGo'), data.profile.avatar, (nickname || 'T')[0].toUpperCase());
  paintAvatar(byId('profileAvatar'), data.profile.avatar, (nickname || 'T')[0].toUpperCase());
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

  if (!upgradeButtonCache) upgradeButtonCache = Array.from(document.querySelectorAll('[data-buy]'));
  upgradeButtonCache.forEach((button) => {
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
  document.querySelectorAll('.nav-item, .nav-menu-item').forEach((button) => {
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
    renderKeybindManager();
  }
  const titles = { home: 'Exchange', mine: 'Mine', news: 'News', friends: 'Friends', earn: 'Earn', profile: 'Профиль' };
  const navTitle = byId('bottomNavTitle');
  if (navTitle) navTitle.textContent = titles[tab] || 'GoldCoin';
  window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
}


const tapCallbacks = { toast, haptic, sound, updateUI, updateDailyProgress };

// Explicit callback contracts used by purchases and reward claims.
const upgradeCallbacks = { toast, haptic, sound, updateUI, renderMine, renderHomeSide, renderDaily };
const refreshAfterReward = { grantCoins, renderDaily, updateUI, toast, haptic };

function quickActionPreference() {
  try { return localStorage.getItem('goldcoin.quickButtonAction') || 'upgrades'; } catch (_) { return 'upgrades'; }
}
function setQuickActionPreference(value) {
  const allowed = ['upgrades', 'sections', 'search', 'profile', 'tab:home', 'tab:mine', 'tab:news', 'tab:friends', 'tab:earn', 'tab:profile'];
  const safe = allowed.includes(value) ? value : 'upgrades';
  try { localStorage.setItem('goldcoin.quickButtonAction', safe); } catch (_) {}
  const select = byId('quickButtonAction'); if (select) select.value = safe;
}
function closeQuickAccess() {
  byId('quickAccessPanel')?.classList.remove('open');
  byId('quickAccessBackdrop')?.classList.remove('open');
  byId('quickAccessPanel')?.setAttribute('aria-hidden', 'true');
  byId('quickAccessBackdrop')?.setAttribute('aria-hidden', 'true');
}
function openQuickAccess() {
  const action = quickActionPreference();
  const panel = byId('quickAccessPanel'); const content = byId('quickAccessContent');
  const title = byId('quickAccessTitle');
  if (!panel || !content) return;
  if (action === 'profile' || action.startsWith('tab:')) { closeQuickAccess(); go(action === 'profile' ? 'profile' : action.slice(4)); return; }
  if (action === 'search') { closeQuickAccess(); byId('bottomNavSearch')?.classList.add('open'); byId('bottomNavSearchInput')?.focus(); return; }
  if (action === 'sections') {
    title.textContent = 'Разделы игры';
    const tabs = [['home','Exchange'],['mine','Mine'],['news','News'],['friends','Friends'],['earn','Earn'],['profile','Профиль']];
    content.innerHTML = '<div class="quick-section-list">' + tabs.map(([id,label]) => `<button type="button" data-quick-tab="${id}"><span>›</span>${label}</button>`).join('') + '</div>';
  } else {
    title.textContent = 'Быстрые улучшения';
    renderMine();
    content.innerHTML = '<div class="upgrade-grid">' + byId('upgradeGrid').innerHTML + '</div>';
  }
  panel.classList.add('open'); byId('quickAccessBackdrop')?.classList.add('open');
  panel.setAttribute('aria-hidden','false'); byId('quickAccessBackdrop')?.setAttribute('aria-hidden','false');
}

const KEYBIND_STORAGE_KEY = 'goldcoin.keybinds.v1';
let keybindCaptureId = null;
function readKeybinds() {
  try { const value = JSON.parse(localStorage.getItem(KEYBIND_STORAGE_KEY) || '{}'); return value && typeof value === 'object' ? value : {}; }
  catch (_) { return {}; }
}
function writeKeybinds(value) {
  try { localStorage.setItem(KEYBIND_STORAGE_KEY, JSON.stringify(value)); } catch (_) {}
}
function keybindCombo(event) {
  const parts = [];
  if (event.ctrlKey) parts.push('Ctrl');
  if (event.altKey) parts.push('Alt');
  if (event.shiftKey) parts.push('Shift');
  parts.push(event.code || event.key);
  return parts.join('+');
}
function keybindLabel(combo) {
  if (!combo) return 'Не назначена';
  return combo.replace(/^Key/, '').replace(/^Digit/, '').replace('Space', 'Пробел').replace('ArrowUp','↑').replace('ArrowDown','↓').replace('ArrowLeft','←').replace('ArrowRight','→');
}
function keybindEscape(value) { return String(value).replace(/[&<>\"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;',"'":'&#39;'}[char])); }
function keybindButtonName(button) {
  const explicit = button.getAttribute('aria-label') || button.title;
  const text = (explicit || button.innerText || button.textContent || '').replace(/\s+/g, ' ').trim();
  return (text || button.id || 'Кнопка').slice(0, 54);
}
function collectKeybindButtons() {
  const buttons = [...document.querySelectorAll('button')].filter(button =>
    !button.closest('[data-kb-ui]') &&
    !button.disabled && button.type !== 'submit' && button.id !== 'quickAccessClose'
  );
  const seen = new Set();
  return buttons.filter((button, index) => {
    let id = button.id ? `id:${button.id}` : '';
    if (!id && button.dataset.tab) id = `tab:${button.dataset.tab}`;
    if (!id && button.dataset.buy) id = `buy:${button.dataset.buy}`;
    if (!id && button.dataset.claimTask) id = `task:${button.dataset.claimTask}`;
    if (!id && button.dataset.navSearch !== undefined) id = 'nav:search';
    if (!id && button.dataset.navMenu !== undefined) id = button.classList.contains('nav-action-button') ? 'nav:quick' : 'nav:sections';
    if (!id) id = `button:${index}:${keybindButtonName(button).toLowerCase().replace(/[^a-zа-я0-9]+/gi,'-').slice(0,24)}`;
    button.dataset.gcKeybindId = id;
    if (seen.has(id)) return false;
    seen.add(id); return true;
  });
}
function renderKeybindManager() {
  const profile = byId('page-profile');
  if (!profile) return;
  let host = byId('keybindManager');
  if (!host) {
    host = document.createElement('section'); host.className = 'keybind-manager profile-card'; host.id = 'keybindManager'; host.dataset.kbUi = 'true';
    host.innerHTML = `<div class="keybind-head"><div><div class="eyebrow">PERSONAL CONTROLS</div><h2>Управление клавишами</h2><p>Назначай клавиши на любые кнопки игры.</p></div><button type="button" class="keybind-reset" data-kb-reset>Сбросить</button></div><div class="keybind-list" id="keybindList"></div><div class="keybind-hint" id="keybindHint">Нажми «Назначить» рядом с действием, затем нажми нужную клавишу.</div>`;
    profile.querySelector('.profile-grid')?.appendChild(host);
  }
  const list = byId('keybindList'); if (!list) return;
  const binds = readKeybinds();
  const buttons = collectKeybindButtons();
  list.innerHTML = buttons.map(button => {
    const id = button.dataset.gcKeybindId;
    return `<div class="keybind-row"><span class="keybind-name">${keybindEscape(keybindButtonName(button))}</span><kbd>${keybindEscape(keybindLabel(binds[id]))}</kbd><button type="button" data-kb-assign="${keybindEscape(id)}">Назначить</button></div>`;
  }).join('');
}
function assignKeybind(id, combo) {
  const binds = readKeybinds();
  for (const [otherId, otherCombo] of Object.entries(binds)) if (otherCombo === combo && otherId !== id) delete binds[otherId];
  binds[id] = combo; writeKeybinds(binds); keybindCaptureId = null; renderKeybindManager();
  const hint = byId('keybindHint'); if (hint) hint.textContent = `Назначено: ${keybindLabel(combo)}. Если клавиша была занята, прежнее назначение снято.`;
}
function handleKeybindKeydown(event) {
  if (keybindCaptureId) {
    event.preventDefault(); event.stopPropagation();
    if (event.key === 'Escape') { keybindCaptureId = null; renderKeybindManager(); return; }
    if (['Control','Alt','Shift','Meta'].includes(event.key)) return;
    assignKeybind(keybindCaptureId, keybindCombo(event)); return;
  }
  if (event.repeat || event.isComposing || event.metaKey) return;
  const target = event.target;
  if (target && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))) return;
  const combo = keybindCombo(event), binds = readKeybinds();
  const entry = Object.entries(binds).find(([, value]) => value === combo);
  if (!entry) return;
  collectKeybindButtons();
  const candidates = [...document.querySelectorAll('button[data-gc-keybind-id]')].filter(item => item.dataset.gcKeybindId === entry[0] && !item.disabled && item.getClientRects().length);
  const button = candidates[candidates.length - 1];
  if (!button) return;
  event.preventDefault(); button.click();
}

function bindEvents() {
  document.addEventListener('keydown', handleKeybindKeydown, true);
  document.addEventListener('click', event => {
    const target = event.target instanceof Element ? event.target : event.target?.parentElement;
    if (!target) return;
    const assign = target.closest('[data-kb-assign]');
    if (assign) {
      keybindCaptureId = assign.dataset.kbAssign;
      const hint = byId('keybindHint'); if (hint) hint.textContent = 'Ожидаю клавишу… Нажми Escape для отмены.';
      assign.textContent = 'Нажми клавишу'; assign.classList.add('listening'); return;
    }
    if (target.closest('[data-kb-reset]')) {
      try { localStorage.removeItem(KEYBIND_STORAGE_KEY); } catch (_) {}
      keybindCaptureId = null; renderKeybindManager();
      const hint = byId('keybindHint'); if (hint) hint.textContent = 'Все назначения сброшены.';
    }
  });
  renderKeybindManager();
  document.addEventListener('click', (event) => {
    const target = event.target instanceof Element ? event.target : event.target?.parentElement;
    if (!target) return;

    const homeToggle = target.closest('[data-nav-home]');
    if (homeToggle) {
      go('home');
      byId('bottomNavMenu')?.classList.remove('open');
      document.querySelectorAll('[data-nav-menu]').forEach((item) => item.setAttribute('aria-expanded', 'false'));
      closeQuickAccess();
      return;
    }

    const menuToggle = target.closest('[data-nav-menu]');
    if (menuToggle) {
      if (menuToggle.classList.contains('nav-action-button')) openQuickAccess();
      else {
        const menu = byId('bottomNavMenu');
        const open = menu && !menu.classList.contains('open');
        menu?.classList.toggle('open', !!open);
      }
      menuToggle.setAttribute('aria-expanded', 'true');
      return;
    }
    const quickTab = target.closest('[data-quick-tab]');
    if (quickTab) { go(quickTab.dataset.quickTab); closeQuickAccess(); return; }
    if (target.closest('#quickAccessClose') || target.closest('#quickAccessBackdrop')) { closeQuickAccess(); return; }

    const searchToggle = target.closest('[data-nav-search]');
    if (searchToggle) {
      const panel = byId('bottomNavSearch');
      panel?.classList.toggle('open');
      if (panel?.classList.contains('open')) byId('bottomNavSearchInput')?.focus();
      return;
    }

    const tabButton = target.closest('[data-tab]');
    if (tabButton) {
      if (data.settings.sound && window.GoldCoinAudio) window.GoldCoinAudio.play('button');
      go(tabButton.dataset.tab);
      byId('bottomNavMenu')?.classList.remove('open');
      document.querySelectorAll('[data-nav-menu]').forEach((item) => item.setAttribute('aria-expanded', 'false'));
      return;
    }

    const upgradeButton = target.closest('[data-buy]');
    if (upgradeButton) {
      buyUpgrade(upgradeButton.dataset.buy, upgradeCallbacks);
      if (byId('quickAccessPanel')?.classList.contains('open') && quickActionPreference() === 'upgrades') {
        renderMine(); byId('quickAccessContent').innerHTML = '<div class="upgrade-grid">' + byId('upgradeGrid').innerHTML + '</div>';
      }
      return;
    }

    const taskButton = target.closest('[data-claim-task]');
    if (taskButton) { if (data.settings.sound && window.GoldCoinAudio) window.GoldCoinAudio.play('reward'); claimTask(taskButton.dataset.claimTask, refreshAfterReward); return; }
  });

  const quickActionSelect = byId('quickButtonAction');
  if (quickActionSelect) { setQuickActionPreference(quickActionPreference()); quickActionSelect.addEventListener('change', () => setQuickActionPreference(quickActionSelect.value)); }
  byId('quickAccessClose')?.addEventListener('click', closeQuickAccess);
  byId('quickAccessBackdrop')?.addEventListener('click', closeQuickAccess);
  byId('bottomNavSearchForm')?.addEventListener('submit', (event) => {
    event.preventDefault();
    const query = (byId('bottomNavSearchInput')?.value || '').trim().toLocaleLowerCase('ru');
    if (!query) return;
    const pages = [...document.querySelectorAll('.page')];
    const match = pages.find((page) => page.innerText.toLocaleLowerCase('ru').includes(query));
    if (match) { go(match.id.replace('page-', '')); byId('bottomNavSearch')?.classList.remove('open'); }
    else toast('Ничего не найдено.');
  });

  byId('tapTarget').addEventListener('click', () => tap(tapCallbacks));
  byId('tapButton').addEventListener('click', () => tap(tapCallbacks));
  byId('boostButton').addEventListener('click', () => { if (data.settings.sound && window.GoldCoinAudio) window.GoldCoinAudio.play('boost'); triggerBoost({ toast, updateUI, save }); });
  byId('claimDaily').addEventListener('click', () => { if (data.settings.sound && window.GoldCoinAudio) window.GoldCoinAudio.play('reward'); claimLogin(refreshAfterReward); });
  byId('avatarGo').addEventListener('click', () => go('profile'));
  byId('chooseAvatar').addEventListener('click', () => byId('avatarFile').click());
  byId('avatarFile').addEventListener('change', async (event) => {
    const file = event.target.files && event.target.files[0];
    if (!file) return;
    try {
      data.profile.avatar = await compressAvatar(file);
      saveNow(); updateUI(); toast('Аватар обновлён');
    } catch (error) { toast(error && error.message ? error.message : 'Не удалось загрузить фото'); }
    event.target.value = '';
  });
  byId('removeAvatar').addEventListener('click', () => {
    data.profile.avatar = ''; saveNow(); updateUI(); toast('Аватар удалён');
  });

  byId('saveNickname').addEventListener('click', () => {
    data.profile.nickname = window.GoldCoinAPI?.security?.nickname(byId('nicknameInput').value) || byId('nicknameInput').value.trim().slice(0, 20) || 'Игрок';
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
  if (file.size > (window.GoldCoinAPI?.security?.validateSave({}, file.size).maxBytes || 2 * 1024 * 1024)) {
    toast('Файл сохранения слишком большой (максимум 2 МБ).');
    return;
  }
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const raw = JSON.parse(reader.result);
      const validation = window.GoldCoinAPI?.security?.validateSave(raw, file.size);
      if (validation && !validation.ok) throw new Error(validation.errors.join(','));
      if (!raw || typeof raw.points !== 'number' || !raw.profile) throw new Error('Invalid save');
      const safeImport = window.GoldCoinAPI?.security?.prepareImport(raw) || raw;
      saveNow();
      replaceData(normaliseData(safeImport));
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

let lastUiRefresh = 0;
let lastSecurityCheckAt = 0;
function tick() {
  const now = Date.now();
  if (now - lastSecurityCheckAt >= 10000) {
    window.GoldCoinAPI?.security?.inspectState(data);
    lastSecurityCheckAt = now;
  }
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
    if (now - lastUiRefresh >= 2000) { updateUI(); lastUiRefresh = now; }
  }

  updateDailyClock();
  if (now - data.lastTick > 15000) save();
}

// ---- GoldCoin 2.1 performance & maintenance tools ----
const GC_DIAG = { frames: [], errors: [], started: performance.now(), lastFrame: performance.now(), monitor: false, timer: 0, lastDisplay: 0 };
function gcLog(type, message) {
  GC_DIAG.errors.unshift({ type, message: String(message).slice(0, 220), time: new Date().toLocaleTimeString() });
  GC_DIAG.errors.length = Math.min(GC_DIAG.errors.length, 60);
  const log = byId('gcDebugLog');
  if (log) log.textContent = GC_DIAG.errors.slice(0, 12).map(x => `[${x.time}] ${x.type}: ${x.message}`).join('\n') || 'Ошибок пока нет.';
}
function gcSetStatus(id, value) { const el = byId(id); if (el) el.textContent = value; }
function gcUpdateMonitor() {
  if (!GC_DIAG.monitor) return;
  const now = performance.now();
  const elapsed = now - GC_DIAG.lastFrame;
  GC_DIAG.lastFrame = now;
  if (elapsed > 0 && elapsed < 250) GC_DIAG.frames.push(elapsed);
  if (GC_DIAG.frames.length > 60) GC_DIAG.frames.shift();
  if (now - GC_DIAG.lastDisplay >= 700) {
    const avg = GC_DIAG.frames.reduce((a,b)=>a+b,0) / Math.max(1, GC_DIAG.frames.length);
    gcSetStatus('gcFps', `${Math.round(1000 / Math.max(1, avg))} FPS`);
    gcSetStatus('gcFrame', `${avg.toFixed(1)} ms`);
    const mem = performance.memory;
    gcSetStatus('gcMemory', mem ? `${(mem.usedJSHeapSize/1048576).toFixed(1)} / ${(mem.jsHeapSizeLimit/1048576).toFixed(0)} MB` : 'Недоступно в этом браузере');
    gcSetStatus('gcDevice', `${navigator.hardwareConcurrency || '?'} поток(а) · ${navigator.deviceMemory || '?'} GB RAM`);
    GC_DIAG.lastDisplay = now;
  }
  GC_DIAG.timer = requestAnimationFrame(gcUpdateMonitor);
}
function gcInstallTools() {
  const profile = byId('page-profile');
  if (!profile || byId('gcTools')) return;
  const card = document.createElement('section');
  card.className = 'profile-card gc-tools'; card.id = 'gcTools';
  card.innerHTML = `<div class="side-card-head"><div><div class="eyebrow">RAVEN GAMES · SYSTEM</div><h2>Технический центр</h2></div><span class="local-badge">2.4.0</span></div>
  <div class="gc-metrics"><div><small>Частота кадров</small><b id="gcFps">—</b></div><div><small>Время кадра</small><b id="gcFrame">—</b></div><div><small>Память JS</small><b id="gcMemory">—</b></div><div><small>Устройство</small><b id="gcDevice">—</b></div></div>
  <div class="gc-actions"><button class="secondary-button" id="gcMonitor">Запустить монитор</button><button class="secondary-button" id="gcBenchmark">Benchmark</button><button class="secondary-button" id="gcIntegrity">Проверить файлы</button><button class="secondary-button" id="gcBackup">Создать backup</button><button class="secondary-button" id="gcRestore">Восстановить backup</button><button class="secondary-button" id="gcOffline">Проверить offline</button></div>
  <p class="gc-result" id="gcResult" role="status">Инструменты готовы. Монитор включается только по запросу.</p>
  <details class="gc-debug"><summary>Debug Console · журнал ошибок</summary><pre id="gcDebugLog">Ошибок пока нет.</pre></details>`;
  profile.appendChild(card);
  byId('gcMonitor').addEventListener('click', () => {
    GC_DIAG.monitor = !GC_DIAG.monitor;
    byId('gcMonitor').textContent = GC_DIAG.monitor ? 'Остановить монитор' : 'Запустить монитор';
    if (GC_DIAG.monitor) { GC_DIAG.frames.length = 0; GC_DIAG.lastFrame = performance.now(); GC_DIAG.lastDisplay = 0; gcUpdateMonitor(); }
    else { cancelAnimationFrame(GC_DIAG.timer); GC_DIAG.timer = 0; }
  });
  byId('gcBenchmark').addEventListener('click', () => {
    const start = performance.now(); let checksum = 0;
    for (let i=0;i<120000;i++) checksum += Math.sqrt(i) * Math.sin(i % 100);
    const calc = performance.now() - start;
    const domStart = performance.now();
    for (let i=0;i<3000;i++) document.getElementById('balance');
    const dom = performance.now() - domStart;
    gcSetStatus('gcResult', `Benchmark завершён: вычисления ${calc.toFixed(1)} ms · DOM ${dom.toFixed(1)} ms · ${checksum.toFixed(0)}.`);
  });
  byId('gcIntegrity').addEventListener('click', async () => {
    const required = ['balance','tapTarget','tapButton','upgradeGrid','dailyTasks','profileNickname','page-news','page-profile'];
    const missing = required.filter(id => !byId(id));
    const paths = ['goldcoin/icons/home.svg','goldcoin/icons/coins.svg','goldcoin/icons/mine.svg','goldcoin/assets/hamster.webp','goldcoin/css/base.css','goldcoin/css/components.css','goldcoin/js/bundle.js','goldcoin-sw.js'];
    let missingFiles = [];
    if (location.protocol !== 'file:') {
      const checks = await Promise.all(paths.map(async path => { try { const r=await fetch(path,{cache:'no-store'}); return r.ok ? null : path; } catch (_) { return path; } }));
      missingFiles = checks.filter(Boolean);
    }
    gcSetStatus('gcResult', missing.length || missingFiles.length ? `Проблемы: ${missing.concat(missingFiles).join(', ')}` : `Проверка пройдена: ${required.length} элементов интерфейса на месте${location.protocol==='file:' ? '; проверка файлов пропущена для file://.' : ', ресурсы доступны.'}`);
  });
  byId('gcBackup').addEventListener('click', () => {
    saveNow();
    try { platformStorage.setItem(STORAGE_KEY+'_manual_backup', JSON.stringify(data)); gcSetStatus('gcResult','Резервная копия создана на этом устройстве.'); }
    catch(e) { gcSetStatus('gcResult','Не удалось создать копию: недостаточно места в хранилище.'); gcLog('SAVE',e.message); }
  });
  byId('gcRestore').addEventListener('click', () => {
    try {
      const raw = platformStorage.getItem(STORAGE_KEY+'_manual_backup');
      if (!raw) { gcSetStatus('gcResult','Резервная копия ещё не создана.'); return; }
      const restored = JSON.parse(raw);
      if (!restored || typeof restored.points !== 'number' || !restored.profile) throw new Error('Неверный формат резервной копии');
      replaceData(normaliseData(restored)); updateUI(); renderMine(); renderDaily(); renderHomeSide(); renderLeaderboard(); saveNow();
      gcSetStatus('gcResult','Резервная копия восстановлена.');
    } catch(e) { gcSetStatus('gcResult','Восстановление не удалось: '+e.message); gcLog('BACKUP',e.message); }
  });
  byId('gcOffline').addEventListener('click', () => {
    const sw = 'serviceWorker' in navigator;
    gcSetStatus('gcResult', `Сеть: ${navigator.onLine ? 'онлайн' : 'офлайн'} · Service Worker: ${sw ? 'поддерживается' : 'не поддерживается'} · PWA-кэш работает на HTTPS/localhost; file:// использует локальные файлы без SW.`);
  });
}
window.addEventListener('error', e => gcLog('JS', e.message || 'Неизвестная ошибка'));
window.addEventListener('unhandledrejection', e => gcLog('PROMISE', e.reason?.message || e.reason || 'Отклонённый Promise'));
window.addEventListener('goldcoin:storage-error', e => gcLog('STORAGE', e.detail?.message || 'Ошибка сохранения'));
if ((navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) || (navigator.deviceMemory && navigator.deviceMemory <= 4) || matchMedia('(prefers-reduced-motion: reduce)').matches) document.documentElement.classList.add('gc-low-power');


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
  gcInstallTools();

  setInterval(tick, 1000);
  setInterval(save, 30_000);
  saveNow();
  markPlayable();
  document.documentElement.dataset.goldcoinVersion = APP_VERSION;
  window.GoldCoinAPI?.events?.emit('game:ready', { version: APP_VERSION });
}

boot().catch((error) => {
  console.error('GoldCoin startup failed', error);
  const errorElement = document.createElement('div');
  errorElement.className = 'startup-error';
  errorElement.textContent = 'Не удалось запустить игру. Обнови страницу.';
  document.body.appendChild(errorElement);
});


})();
