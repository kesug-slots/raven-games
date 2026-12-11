import { formatNumber } from './utils.js';

export const STORAGE_KEY = 'kesug_tap_local_v1';
export const APP_VERSION = '2.4.0';

export const DEFAULT_DATA = {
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
  settings: { sound: false, vibe: true },
  empire: { buildings: { mine: 0, factory: 0, bank: 0 }, helper: 0, lab: 0, prestige: 0, coinSkin: 'classic', ore: 0, vault: { balance: 0, lastAt: Date.now() }, chestDay: '', expedition: { sentAt: 0, completed: false }, marketDay: '', marketRate: 12, mini: { until: 0, taps: 0, best: 0, attemptsDay: '' }, achievements: [] }
};

export const UPGRADE_DEFS = [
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

export const OLD_UPGRADE_MAP = {
  tapPower: ['hotWater', 'leafPress', 'sugarCrystal'],
  autoMiner: ['autoTea', 'teaDrone'],
  coinMult: ['herbalMix', 'doubleInfuser', 'luckySpoon'],
  energyCapacity: ['thermos', 'porcelain', 'snowKettle'],
  energyRegen: ['steamNozzle', 'autoFilter']
};

export const ICON = (name) => `<img class="ui-icon" src="./icons/${name}.svg" alt="" aria-hidden="true">`;
