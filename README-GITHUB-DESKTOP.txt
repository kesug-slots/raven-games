RAVEN Games repository — GoldCoin Game + Studio 3.3.1

CANONICAL GAME / TELEGRAM MINI APP / PWA URL
https://kesug-slots.github.io/raven-games/kesug%20slots.html

Both root `index.html` and `kesug slots.html` are playable entry points to the same GoldCoin game. The official PWA and Telegram Mini App URL remains the existing `kesug slots.html` address. Do not remove either entry point.

GOLDCOIN STUDIO
Open https://kesug-slots.github.io/raven-games/studio/ after publishing, or use the GoldCoin Studio link in the in-game Profile.

Studio includes:
- Editable 3D scene: select, move, rotate, scale, rename, hide/show, duplicate, delete and re-parent objects.
- Material editing: mesh colour, roughness and metalness; light colour, intensity and range.
- Create primitives, groups and lights; import GLB/glTF; export a full GLB scene or the hamster group.
- Live game preview across Exchange, Mine, Friends, Earn, News and Profile. Click a mapped panel to select it; Shift-drag to reposition it.
- Edit mapped UI panel colours, text colours, width, padding, radius, font size, X/Y offset and visibility.
- Edit global theme, gameplay coefficients, animation response, branding text and optional CSS.
- Import/export Studio JSON projects and runtime config; edit selected source files and download the changed copies.

PUBLISH WITH GITHUB DESKTOP
1. Extract the complete archive contents into the existing local `raven-games` repository folder. The root `index.html` and `kesug slots.html` are now kept in sync as two valid ways to open the game.
2. Allow updated files to be replaced.
3. Commit to main, then Push origin.
4. Open the canonical URL above after GitHub Pages finishes publishing. Studio is at `/studio/`.

Studio settings are saved locally in the browser and are live in the embedded preview. To publish UI/gameplay settings for every player, export `game-overrides.js` from Studio and replace `goldcoin/studio/game-overrides.js` in the repository. To use the edited 3D hamster, export `hamster-custom.glb`, place it in `goldcoin/assets/`, and leave the 3D hamster option enabled in the exported runtime config.

A static browser editor cannot directly write to GitHub or arbitrary disk locations. Exported files must be added to the repository and pushed with GitHub Desktop. No build step, Node.js, npm, or backend is required to publish.

The 3D editor loads Three.js r187 from jsDelivr on first use, so its first launch requires an internet connection. The main GoldCoin game remains independent of the editor's Three.js runtime.

ANDROID / WINDOWS APP PACKAGING
See `PACKAGING-QUICKSTART-RU.md`.
- Android APK/AAB: `packaging/pwabuilder/android/README-PWABUILDER-RU.md`.
- Windows MSIX/MSIXBundle: `packaging/pwabuilder/windows/README-PWABUILDER-WINDOWS-RU.md`.
Both packages are generated online by PWABuilder from the published HTTPS PWA. No Rust, Visual Studio, C++ Build Tools, Android Studio, Node.js or npm are required locally. The repository does not contain prebuilt APK/AAB/MSIX files. Windows output is MSIX/MSIXBundle, not a standalone EXE.
