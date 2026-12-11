# GoldCoin Animation Stack 3.1.8

## Libraries and roles

| Engine | Pinned version | Use | Loading policy |
|---|---:|---|---|
| GSAP | 3.15.1 | Optional future timeline effects | Lazy script |
| Anime.js | 5.0.1 | Floating tap feedback | Lazy ES module |
| Popmotion | 11.0.5 | Spring press response | Lazy ES module |
| Motion (Framer Motion successor) | 15.0.2 | Navigation micro-interaction | Lazy ES module |
| Motion/Three | 15.0.2 | Optional Three.js Object3D/material animations | Lazy ES module |
| mo.js | 1.7.1 | Periodic upgrade/reward burst | Lazy script |
| Vivus | 0.4.6 | SVG outline drawing | Lazy script |

## Compatibility notes

GoldCoin is a vanilla JavaScript app, not a React app. Motion's standalone JS API is used; its React component API is not loaded. The old `framer-motion-3d` package is deprecated, so the current `motion/three` integration is documented as the supported option for future Three.js models. The live hamster is a locally bundled transparent WebP. The production tap target deliberately uses only a short CSS press scale: no perspective transform, pointer parallax, WebGL renderer, or third-party animation on each tap.

## Performance rules

- No animation engine is a blocking dependency for the game.
- Each engine is loaded only after its associated UI feature is used.
- One failed CDN request falls back to CSS animations; click/economy logic is independent.
- Reduced-motion preferences are respected by CSS effects.
- The live mascot uses a local WebP and a single low-cost CSS press response; there is no WebGL setup, pointer tracking, or permanent render loop.
- Animation engines are cached by the browser/Service Worker after a successful network fetch where supported. First use of each engine requires a network connection.


## Mascot rendering

The production hamster is a transparent local WebP rendered without a 3D scene. The tap target does not load GSAP, Popmotion, Motion, or WebGL on every tap. A simple scale response is handled by CSS; other animation libraries remain optional for buttons, navigation and upgrade feedback.
