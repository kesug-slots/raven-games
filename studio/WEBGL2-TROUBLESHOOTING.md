# GoldCoin Studio — WebGL2 troubleshooting

GoldCoin Studio uses Three.js WebGLRenderer and therefore requires WebGL 2. WebGL 1 is not supported by current Three.js releases.

If the 3D viewport does not start:

1. Confirm the Studio is opened from GitHub Pages over HTTPS.
2. In Yandex Browser, open Settings → System and enable hardware acceleration if available.
3. Fully restart the browser.
4. Close other tabs that use 3D/WebGL, then reopen `/raven-games/studio/`.
5. Read the diagnostic code shown in the viewport overlay. It includes the WebGL2 result and the caught renderer error.

The editor requests the high-performance graphics adapter and uses a reduced pixel ratio to keep the viewport lighter on older GPUs.
