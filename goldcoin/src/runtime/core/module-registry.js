/* Runtime registry prevents duplicate registration and exposes read-only module status. */
(function (root) {
  'use strict';
  const runtime = root.GoldCoinRuntime || (root.GoldCoinRuntime = {});
  const modules = new Map();
  function register(name, api) {
    const key = String(name || '').trim();
    if (!key || !api || typeof api !== 'object') throw new TypeError('A module name and API are required');
    if (modules.has(key)) throw new Error('Duplicate GoldCoin runtime module: ' + key);
    modules.set(key, Object.freeze(api));
    runtime.events?.emit('runtime:module-registered', { name: key });
    return modules.get(key);
  }
  function get(name) { return modules.get(String(name)) || null; }
  function list() { return [...modules.keys()].sort(); }
  runtime.registry = Object.freeze({ register, get, list });
  if (typeof module !== 'undefined' && module.exports) module.exports = runtime.registry;
})(globalThis);
