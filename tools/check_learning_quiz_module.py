from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]
module = (ROOT / 'js/modules/learning-quiz.js').read_text()
bridge = (ROOT / 'js/tools-src/06-quiz.js').read_text()
progress = (ROOT / 'js/tools-src/11-movement-and-progress.js').read_text()
registry = (ROOT / 'js/tools-src/16-radiation-dose-per-study-and-kvp-mas.js').read_text()
index = (ROOT / 'index.html').read_text()
sw = (ROOT / 'sw.js').read_text()
checks = {
    'module exposes isolated quiz API': 'window.RadiEyeLearningQuiz = Object.freeze' in module,
    'module owns question loading': 'fetch("./data.public.json"' in module,
    'module owns session state': 'var state = { i: 0, pick: -1, right: 0, done: 0 }' in module,
    'compatibility bridge delegates': 'window.RadiEyeLearningQuiz.open()' in bridge,
    'registry uses module close': 'quiz: { open: openQuiz, close: closeQuiz, render: renderQuiz }' in registry,
    'progress reads public snapshot': 'window.RadiEyeLearningQuiz.snapshot()' in progress,
    'module loaded before tools runtime': index.index('js/modules/learning-quiz.js') < index.index('js/tools.js'),
    'module included in service worker': './js/modules/learning-quiz.js' in sw,
}
for label, ok in checks.items(): print(('[OK] ' if ok else '[FAIL] ') + label)
raise SystemExit(0 if all(checks.values()) else 1)
