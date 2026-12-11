# Optional source-module library

This catalog contains 208 separately testable calculation and utility modules. Their implementations are CommonJS modules intended for developer tooling and isolated tests; they are not automatically loaded by the browser game.

The live production systems are in `../runtime/`. The public browser API is `window.GoldCoinAPI`, loaded by the canonical entry page before `js/bundle.js`.

Run `node tools/test-modules.js` from the `goldcoin/` folder to test this optional catalog. Run `node tools/test-runtime.js` to test the production runtime modules.
