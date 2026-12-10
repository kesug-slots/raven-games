GOLDCOIN 3.0.0 — RAVEN Games

DEPLOYMENT
1. Extract this archive.
2. Upload the contents of the GoldCoin-3.0.0 folder to the ROOT of your existing GitHub Pages repository (not the folder itself).
3. Keep the css, js, src, assets and icons folders in place.
4. Enable GitHub Pages for the branch/folder you use.
5. Open the site once while online so the new service-worker cache can install.

GITHUB FILE LIMIT
GitHub's browser uploader generally limits one upload batch to 100 files. It is not a permanent 100-file limit for a repository folder. This build reduces src from 183 files to 36 required files. If GitHub still rejects the complete project selection, upload it in batches of 100 or fewer while keeping the folder paths unchanged. GitHub Desktop can also commit the full extracted folder in one commit.

SAVE COMPATIBILITY
The existing local save key kesug_tap_local_v1 is preserved. Do not delete browser site data if you want to keep the current local progress. Export a save from Profile before changing browsers or devices.

RUNNING
The app supports static hosting and does not require Node.js, npm, or a custom backend. The PWA/offline cache requires HTTPS or localhost; the game itself can also be opened as a regular static page.
