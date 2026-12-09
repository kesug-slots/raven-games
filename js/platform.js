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

export const platformStorage = findStorage();
export const platformState = { mode: platformStorage === fallbackStorage ? 'memory' : 'local', playable: false };
export const platformReady = Promise.resolve(platformState);

export function markPlayable() { platformState.playable = true; }
