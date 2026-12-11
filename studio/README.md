# GoldCoin Studio 3.3.0

GoldCoin Studio is the visual editor for the static GoldCoin GitHub Pages project. It combines a Three.js scene editor, a live same-origin game preview, design controls, gameplay tuning, animation settings, asset import/export, and a source editor.

## Open

After publishing the repository, open `https://kesug-slots.github.io/raven-games/studio/` or use the GoldCoin Studio link in the in-game Profile. The editor requires HTTPS and an internet connection to load Three.js r187 from jsDelivr. The game itself remains independent of the 3D editor unless the optional 3D hamster is enabled.

## What can be edited

- **3D scene:** select objects in the viewport or hierarchy; drag hierarchy rows to parent objects; use Move/Rotate/Scale gizmos; rename, hide/show, duplicate, delete, reparent, and edit position/rotation/scale. Change mesh material colour, roughness and metalness; change light colour, intensity and range; add cubes, spheres, cylinders, cones, toruses, planes, groups and lights; set the scene background; import GLB/glTF; export a complete GLB scene or just the hamster group.
- **Live game design:** the embedded game preview has an editor-selection mode. Click an allowed game block to select it; Shift-drag it to move it. Change its background/text colours, width, padding, radius, font size, X/Y offset, or visibility. Layout rules are stored in the runtime config and are applied by the game bridge on the real game page.
- **Theme:** change accent, page, panel, raised-panel and text colours, card radius, UI scale/density, and add an optional CSS override.
- **Gameplay:** change tap income multiplier, energy cost, energy regeneration/capacity multipliers and Boost multiplier. These settings are read by the actual game bundle.
- **Motion and assets:** tune tap feedback, upload a local hamster image, or export the editable 3D hamster as `hamster-custom.glb`.
- **Optional 3D hamster:** enable the `Use GLB hamster` option, export the hamster GLB, and copy it to `goldcoin/assets/hamster-custom.glb`. The game loads this model on demand and retains the WebP fallback if WebGL or the model is unavailable.
- **Source files:** open selected HTML/CSS/JS files, edit text, and download the changed file for GitHub Desktop replacement.
- **Project:** local scene autosave, undo/redo, JSON project export/import, GLB export/import, runtime config export/import.

## How edits reach the game

The Studio and game share the same origin. Studio settings are persisted in `localStorage` under `goldcoin.studio.config.v1`; the runtime bridge reads them on the game page. The embedded live preview receives changes with same-origin `postMessage`. Layout overrides are applied only to a fixed allowlist of known game elements.

For a permanent build shared with other players:

1. Export `game-overrides.js` from Studio and replace `goldcoin/studio/game-overrides.js` with it.
2. For the 3D hamster, export `hamster-custom.glb` and place it at `goldcoin/assets/hamster-custom.glb`; keep `assets.use3D` enabled in the exported runtime config.
3. For edited source files, download the changed copy and replace the matching path in the repository.
4. Commit and push with GitHub Desktop.

A static browser editor cannot directly write into a GitHub repository or arbitrary files on disk. It exports project/config/model/source files for the user to commit. It never uploads player saves.

## Controls

- W/E/R: Move / Rotate / Scale.
- Ctrl+S: local save.
- Ctrl+Z / Ctrl+Y: undo / redo.
- Delete: remove selected 3D object.
- Drag a hierarchy row onto a group to re-parent an object.
- In the live game preview, click an element to select it; Shift-drag to reposition it.


## 3.3.2 — WebGL2 diagnostics

- WebGL2 is probed explicitly before creating the Three.js renderer.
- The editor requests the high-performance graphics adapter and reuses the tested WebGL2 context.
- Startup errors now show a specific diagnostic and a safe retry action.
- If WebGL2 is unavailable, enable browser hardware acceleration and restart the browser.
