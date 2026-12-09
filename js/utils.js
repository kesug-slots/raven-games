export const DAY_MS = 86_400_000;

export const clone = (value) => JSON.parse(JSON.stringify(value));

export function safeNumber(value, fallback = 0) {
  const number = Number(value);
  return Number.isFinite(number) && number >= 0 ? number : fallback;
}

export function formatNumber(value) {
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

export const compactNumber = formatNumber;

export function localDay(date = new Date()) {
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');
}

export function daySeed(text) {
  let hash = 2166136261;
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function seededRandom(seed) {
  let value = seed >>> 0;
  return () => {
    value += 0x6D2B79F5;
    let next = value;
    next = Math.imul(next ^ (next >>> 15), next | 1);
    next ^= next + Math.imul(next ^ (next >>> 7), next | 61);
    return ((next ^ (next >>> 14)) >>> 0) / 4294967296;
  };
}

export function byId(id) {
  return document.getElementById(id);
}
