/* GoldCoin 3.1.8 — optional micro-interactions for controls only. The hamster tap target is intentionally animation-free. */
(function () {
  'use strict';
  const loader = window.GoldCoinAnimationEngines;
  if (!loader) return;
  const safeLoad = id => loader.load(id).catch(() => null);

  function animatePopmotion(target) {
    safeLoad('popmotion').then(api => {
      if (!api || typeof api.spring !== 'function' || !target || !target.isConnected) return;
      api.spring({ from: 1, to: .975, stiffness: 520, damping: 22 }).start({
        update: value => { target.style.transform = 'scale(' + value + ')'; },
        complete: () => { target.style.transform = ''; }
      });
    });
  }

  function animateMotion(target) {
    safeLoad('motion').then(api => {
      if (!api || typeof api.animate !== 'function' || !target || !target.isConnected) return;
      api.animate(target, { scale: [1, .97, 1] }, { duration: .20, ease: 'easeOut' });
    });
  }

  function burstMojs(target) {
    safeLoad('mojs').then(api => {
      const Mo = api || window.mojs;
      if (!Mo || !Mo.Burst || !target || !target.isConnected || target.querySelector('.gc-mojs-burst')) return;
      const host = document.createElement('span');
      host.className = 'gc-mojs-burst';
      host.setAttribute('aria-hidden', 'true');
      target.appendChild(host);
      try {
        new Mo.Burst({ parent: host, radius: { 0: 34 }, count: 6, children: { shape: 'circle', radius: { 3: 0 }, fill: ['#f7c75e','#ffe7a2','#9ed8ff'], duration: 460, easing: 'cubic.out' } }).play();
      } catch (_) { host.remove(); return; }
      window.setTimeout(() => host.remove(), 650);
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    const tapButton = document.getElementById('tapButton');
    if (tapButton) tapButton.addEventListener('click', () => animatePopmotion(tapButton), { passive: true });
    document.querySelectorAll('.nav-round-button, .nav-action-button').forEach(button => {
      button.addEventListener('click', () => animateMotion(button), { passive: true });
    });
    document.addEventListener('click', event => {
      const upgrade = event.target.closest('#upgradeGrid button, #quickAccessContent button, .buy-button');
      if (upgrade) burstMojs(upgrade);
    }, { passive: true });
  });
})();
