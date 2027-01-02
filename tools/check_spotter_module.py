from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]
module = (ROOT / 'js/modules/spotter.js').read_text()
bridge = (ROOT / 'js/tools-src/09-spotter.js').read_text()
registry = (ROOT / 'js/tools-src/16-radiation-dose-per-study-and-kvp-mas.js').read_text()
html = (ROOT / 'index.html').read_text()
sw = (ROOT / 'sw.js').read_text()
checks = {
    'module API and progress snapshot': 'RadiEyeSpotterModule' in module and 'create: create' in module and 'snapshot: function' in module,
    'private session state': 'var sp = {' in module,
    'existing viewer only': 'root.RadiEye3D' in module and 'new THREE' not in module,
    'compatibility bridge': 'RadiEyeSpotterModule.create' in bridge,
    'module close handler': 'close: closeSpotter' in registry,
    'script load': './js/modules/spotter.js' in html,
    'service worker precache': './js/modules/spotter.js' in sw,
    'progress reads public snapshot': 'spotterModule.snapshot()' in (ROOT / 'js/tools-src/11-movement-and-progress.js').read_text(),
}
for label, ok in checks.items(): print(('[OK] ' if ok else '[FAIL] ') + label)
raise SystemExit(0 if all(checks.values()) else 1)
