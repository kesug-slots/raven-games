/* Registers the project-root worker for the canonical legacy game URL. */
(function (root) {
  'use strict';
  const runtime = root.GoldCoinRuntime || (root.GoldCoinRuntime = {});
  async function register() {
    if (!root.navigator?.serviceWorker || !/^https:$/.test(root.location.protocol) && root.location.hostname !== 'localhost' && root.location.hostname !== '127.0.0.1') return { supported: false };
    const base = new URL('./', root.location.href);
    const legacyNestedScope = new URL('goldcoin/', base).href;
    try {
      const registrations = await root.navigator.serviceWorker.getRegistrations();
      await Promise.all(registrations.filter((item) => item.scope === legacyNestedScope).map((item) => item.unregister()));
      const registration = await root.navigator.serviceWorker.register(new URL('goldcoin-sw.js', base).href, { scope: base.pathname, updateViaCache: 'none' });
      runtime.events?.emit('pwa:registered', { scope: registration.scope });
      return { supported: true, scope: registration.scope };
    } catch (error) {
      runtime.audit?.record('pwa-registration-failed', { reason: String(error?.message || 'unknown') });
      return { supported: true, error: String(error?.message || error) };
    }
  }
  runtime.pwa = Object.freeze({ register });
  if (typeof module !== 'undefined' && module.exports) module.exports = runtime.pwa;
  if (root.addEventListener) root.addEventListener('load', () => { register(); }, { once: true });
})(globalThis);
