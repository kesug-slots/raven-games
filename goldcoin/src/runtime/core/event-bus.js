/* GoldCoin runtime: safe in-page event bus. */
(function (root) {
  'use strict';
  const runtime = root.GoldCoinRuntime || (root.GoldCoinRuntime = {});
  const listeners = new Map();
  function on(name, handler) {
    if (typeof handler !== 'function') throw new TypeError('Event handler must be a function');
    const key = String(name);
    if (!listeners.has(key)) listeners.set(key, new Set());
    listeners.get(key).add(handler);
    return () => off(key, handler);
  }
  function once(name, handler) {
    let dispose;
    dispose = on(name, (...args) => { dispose(); handler(...args); });
    return dispose;
  }
  function off(name, handler) {
    const set = listeners.get(String(name));
    if (!set) return false;
    const removed = set.delete(handler);
    if (!set.size) listeners.delete(String(name));
    return removed;
  }
  function emit(name, detail) {
    const set = listeners.get(String(name));
    if (!set) return 0;
    let delivered = 0;
    [...set].forEach((handler) => {
      try { handler(detail); delivered += 1; }
      catch (error) { if (root.console && console.error) console.error('[GoldCoin event]', name, error); }
    });
    return delivered;
  }
  runtime.events = Object.freeze({ on, once, off, emit, listenerCount: (name) => listeners.get(String(name))?.size || 0 });
  if (typeof module !== 'undefined' && module.exports) module.exports = runtime.events;
})(globalThis);
