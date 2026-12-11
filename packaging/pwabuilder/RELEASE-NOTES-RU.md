# Packaging profile update

- Removed the Tauri/Rust desktop build path from this packaging profile.
- Android and Windows are both generated via the PWABuilder web UI.
- Android output: APK for direct testing when offered, AAB for Play Store submission.
- Windows output: MSIX/MSIXBundle, not EXE.
- Game URLs, PWA manifest, game storage, game logic and main UI are not changed by this packaging-only update.
