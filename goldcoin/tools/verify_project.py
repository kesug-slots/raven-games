#!/usr/bin/env python3
"""Static integrity checks for the canonical GoldCoin GitHub Pages/PWA package."""
from pathlib import Path
import json, re, sys
from urllib.parse import unquote, urlsplit
ROOT = Path(__file__).resolve().parents[2]
GAME = ROOT / 'goldcoin'
errors = []
manifest = json.loads((ROOT / 'manifest.webmanifest').read_text(encoding='utf-8'))
canonical = './kesug%20slots.html?source=pwa'
if manifest.get('name') != 'GoldCoin — Coin Clicker': errors.append('PWA name is not GoldCoin')
if manifest.get('short_name') != 'GoldCoin': errors.append('PWA short_name is not GoldCoin')
if manifest.get('start_url') != canonical: errors.append('PWA start_url is not the canonical legacy URL')
if manifest.get('scope') != './': errors.append('PWA scope must match the repository path')
for icon in manifest.get('icons', []):
    if not (ROOT / icon['src'].removeprefix('./')).is_file(): errors.append('Missing PWA icon: ' + icon['src'])
sw = (ROOT / 'goldcoin-sw.js').read_text(encoding='utf-8')
match = re.search(r'const APP_SHELL = (\[.*?\]);', sw, re.S)
if not match: errors.append('Could not parse service-worker APP_SHELL')
else:
    for item in json.loads(match.group(1)):
        url_path = urlsplit(item).path
        path = unquote(url_path[2:] if url_path.startswith('./') else url_path)
        if path and path.endswith('/'):
            path += 'index.html'
        if path and not (ROOT / path).is_file(): errors.append('Missing precache file: ' + item)
html = (ROOT / 'kesug slots.html').read_text(encoding='utf-8')
if 'href="./manifest.webmanifest"' not in html: errors.append('Canonical app HTML does not reference root manifest')
if 'goldcoin/src/runtime/api/game-api.js' not in html: errors.append('Runtime API not loaded by canonical page')
if 'kesug%20slots.html' not in manifest.get('start_url', ''): errors.append('Canonical PWA URL missing')
bundle = (GAME / 'js/bundle.js').read_text(encoding='utf-8')
if 'tapLocked' in bundle or 'void burst.offsetWidth' in bundle: errors.append('Old tap lock / forced reflow still present')
if "studioNumber('energyCost', 4, 0, 20)" not in bundle: errors.append('Tap energy cost configuration check missing')
for runtime_file in [
    'core/event-bus.js','core/module-registry.js','security/audit-log.js','security/save-validator.js',
    'security/input-guard.js','security/anti-cheat.js','economy/reward-policy.js','economy/ledger.js',
    'performance/frame-batcher.js','analytics/session-metrics.js','persistence/import-migrations.js',
    'platform/device-capabilities.js','platform/telegram-bridge.js','platform/pwa-controller.js','api/game-api.js'
]:
    if not (GAME / 'src/runtime' / runtime_file).is_file(): errors.append('Missing runtime module: ' + runtime_file)
if errors:
    print('GoldCoin validation FAILED:')
    for error in errors: print(' -', error)
    sys.exit(1)
print('GoldCoin validation PASSED')
print(f"PWA name: {manifest['name']}")
print(f"Canonical start: {manifest['start_url']}")
print(f"Precache entries: {len(json.loads(match.group(1)))}")
print(f"Files: {sum(1 for p in ROOT.rglob('*') if p.is_file())}")
