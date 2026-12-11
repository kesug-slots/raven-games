/** GoldCoin tap energy rules. Kept pure so they can be tested without a browser. */
export const TAP_ENERGY_COST = 4;

export function canAffordTap(energy) {
  const value = Number(energy);
  return Number.isFinite(value) && value >= TAP_ENERGY_COST;
}

export function energyAfterTap(energy) {
  const value = Number(energy);
  return Number.isFinite(value) ? Math.max(0, value - TAP_ENERGY_COST) : 0;
}
