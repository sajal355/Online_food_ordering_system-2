import { STATE_VERSION, createSeedState } from './seed.js';

export const STORAGE_KEY = 'online-food-ordering-system:v2';

const isValidShape = (s) =>
  s &&
  typeof s === 'object' &&
  s.version === STATE_VERSION &&
  ['customers', 'restaurants', 'riders', 'orders', 'deliveries', 'notifications'].every((k) => Array.isArray(s[k])) &&
  s.customers.length > 0 &&
  s.restaurants.length > 0 &&
  s.riders.length > 0 &&
  s.counters &&
  s.session;

export function loadState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (isValidShape(parsed)) return parsed;
    }
  } catch {
    /* corrupt data or storage blocked: fall through to seed */
  }
  return createSeedState();
}

export function saveState(state) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* storage full/blocked: app keeps working in memory */
  }
}

export function clearState() {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* ignore */
  }
}
