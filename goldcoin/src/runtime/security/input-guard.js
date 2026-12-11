/* Normalises player-entered text before it is saved or rendered. */
(function (root) {
  'use strict';
  const runtime = root.GoldCoinRuntime || (root.GoldCoinRuntime = {});
  function nickname(value) {
    return String(value ?? '')
      .normalize('NFKC')
      .replace(/[\u0000-\u001f\u007f-\u009f]/g, '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 20) || 'Игрок';
  }
  function plainText(value, maxLength = 200) {
    return String(value ?? '').normalize('NFKC')
      .replace(/[\u0000-\u001f\u007f-\u009f]/g, '')
      .replace(/\s+/g, ' ').trim().slice(0, Math.max(0, maxLength));
  }
  runtime.inputGuard = Object.freeze({ nickname, plainText });
  if (typeof module !== 'undefined' && module.exports) module.exports = runtime.inputGuard;
})(globalThis);
