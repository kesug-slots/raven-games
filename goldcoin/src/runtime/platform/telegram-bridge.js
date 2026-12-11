/* Optional Telegram Mini App bridge. All methods safely no-op in a normal browser. */
(function (root) {
  'use strict';
  const runtime = root.GoldCoinRuntime || (root.GoldCoinRuntime = {});
  const getApp = () => root.Telegram && root.Telegram.WebApp ? root.Telegram.WebApp : null;
  function init() {
    const app = getApp();
    if (!app) return false;
    try { app.ready?.(); app.expand?.(); app.setHeaderColor?.('#11151d'); app.setBackgroundColor?.('#11151d'); } catch (_) {}
    runtime.events?.emit('platform:telegram-ready', { version: String(app.version || '') });
    return true;
  }
  function haptic(style = 'light') {
    const feedback = getApp()?.HapticFeedback;
    if (!feedback) return false;
    try { feedback.impactOccurred(style); return true; } catch (_) { return false; }
  }
  function isAvailable() { return !!getApp(); }
  runtime.telegram = Object.freeze({ init, haptic, isAvailable });
  if (typeof module !== 'undefined' && module.exports) module.exports = runtime.telegram;
  if (root.document) {
    if (root.document.readyState === 'loading') root.document.addEventListener('DOMContentLoaded', init, { once: true });
    else init();
  }
})(globalThis);
