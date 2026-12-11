# Motion for Three.js (3D integration)

The old `framer-motion-3d` npm package is deprecated. Current Motion documents a `motion/three` integration for animating Three.js objects, materials, and uniforms: https://motion.dev/docs/three. GoldCoin's hamster renderer below is a small standalone WebGL renderer and does not need React or Three.js; this adapter is an optional integration point for future Three.js models.

Do not add `framer-motion-3d` to this vanilla project. It is not loaded by the current hamster renderer.
