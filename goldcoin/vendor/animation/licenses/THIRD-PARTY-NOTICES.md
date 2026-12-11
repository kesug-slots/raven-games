# Third-party animation engines

- GSAP 3.15.1 — GSAP Standard No-Charge License: https://gsap.com/standard-license
- Anime.js 5.0.1 — MIT
- Popmotion 11.0.5 — MIT
- Motion 15.0.2 — MIT
- @mojs/core 1.7.1 — MIT
- Vivus 0.4.6 — MIT

The engines are fetched on demand from pinned public CDN URLs; this repository contains adapters and version/URL metadata, not copies of their upstream source bundles. The base game and its WebGL hamster work without these optional engines using built-in CSS/WebGL fallbacks. Internet is required for the first load of each optional engine. The Service Worker caches successfully fetched allowed CDN assets for subsequent offline use where the browser permits caching.
