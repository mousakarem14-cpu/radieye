from pathlib import Path
root = Path(__file__).resolve().parents[1]
module = (root / 'js/modules/review-scheduler.js').read_text()
bridge = (root / 'js/tools-src/15-review-due-a-real-scheduler.js').read_text()
registry = (root / 'js/tools-src/16-radiation-dose-per-study-and-kvp-mas.js').read_text()
html = (root / 'index.html').read_text()
sw = (root / 'sw.js').read_text()
checks = {
    'isolated factory API': 'RadiEyeReviewModule' in module and 'function create(deps)' in module,
    'local IndexedDB persistence retained': 'indexedDB.open(RV_DB, 1)' in module and 'radieye-review' in module,
    'question deck sourced from app data': 'deps.getData()' in module and 'data.ORGANS' in module,
    'scheduler answer and due-date logic retained': 'function rvAnswer(card, right)' in module and '600000' in module,
    'compatibility bridge delegates': 'RadiEyeReviewModule.create' in bridge,
    'registry uses module close handler': 'review: { open: openReview, close: reviewModule.close' in registry,
    'module loaded before tools runtime': html.index('review-scheduler.js') < html.index('js/tools.js'),
    'service worker precache includes module': './js/modules/review-scheduler.js' in sw,
}
for label, ok in checks.items():
    print(('[OK] ' if ok else '[FAIL] ') + label)
raise SystemExit(0 if all(checks.values()) else 1)
