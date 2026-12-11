/* GoldCoin Animation Engine Loader 3.1.5
 * Pinned CDN dependencies, loaded only when a feature requests them.
 * The core game never waits for a third-party animation package.
 */
(function (root) {
  'use strict';
  const specs = {
    gsap: { type: 'script', url: 'https://cdn.jsdelivr.net/npm/gsap@3.15.1/dist/gsap.min.js', pick: () => root.gsap },
    animejs: { type: 'module', url: 'https://esm.sh/animejs@5.0.1?bundle' },
    popmotion: { type: 'module', url: 'https://esm.sh/popmotion@11.0.5?bundle' },
    motion: { type: 'module', url: 'https://esm.sh/motion@15.0.2?bundle' },
    motionThree: { type: 'module', url: 'https://esm.sh/motion@15.0.2/three?external=three' },
    mojs: { type: 'script', url: 'https://cdn.jsdelivr.net/npm/@mojs/core@1.7.1/dist/mo.umd.js', pick: () => root.mojs },
    vivus: { type: 'script', url: 'https://cdnjs.cloudflare.com/ajax/libs/vivus/0.4.6/vivus.min.js', pick: () => root.Vivus }
  };
  const pending = new Map();
  const loaded = new Map();
  function loadScript(id, spec) {
    return new Promise((resolve, reject) => {
      const existing = document.querySelector('script[data-gc-engine="' + id + '"]');
      if (existing && spec.pick && spec.pick()) return resolve(spec.pick());
      const script = existing || document.createElement('script');
      const done = () => {
        const api = spec.pick ? spec.pick() : true;
        if (api) resolve(api); else reject(new Error(id + ' loaded without expected global'));
      };
      script.addEventListener('load', done, { once: true });
      script.addEventListener('error', () => reject(new Error('Cannot load ' + id)), { once: true });
      if (!existing) {
        script.src = spec.url;
        script.async = true;
        script.crossOrigin = 'anonymous';
        script.dataset.gcEngine = id;
        document.head.appendChild(script);
      }
      if (existing && spec.pick && spec.pick()) resolve(spec.pick());
    });
  }
  async function load(id) {
    if (!specs[id]) throw new Error('Unknown animation engine: ' + id);
    if (loaded.has(id)) return loaded.get(id);
    if (pending.has(id)) return pending.get(id);
    const spec = specs[id];
    const promise = (async () => {
      let api;
      if (spec.type === 'script') {
        api = await loadScript(id, spec);
      } else {
        api = await import(spec.url);
      }
      loaded.set(id, api);
      root.dispatchEvent(new CustomEvent('goldcoin:engine-ready', { detail: { id } }));
      return api;
    })().catch(error => {
      pending.delete(id);
      root.dispatchEvent(new CustomEvent('goldcoin:engine-fallback', { detail: { id, message: error.message } }));
      throw error;
    });
    pending.set(id, promise);
    return promise;
  }
  function status() {
    return Object.freeze({ loaded: [...loaded.keys()], pending: [...pending.keys()], available: Object.keys(specs) });
  }
  root.GoldCoinAnimationEngines = Object.freeze({ load, status, versions: Object.freeze({ gsap:'3.15.1', animejs:'5.0.1', popmotion:'11.0.5', motion:'15.0.2', motionThree:'15.0.2', mojs:'1.7.1', vivus:'0.4.6' }) });
})(window);
