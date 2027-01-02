from pathlib import Path
root = Path(__file__).resolve().parents[1]
module = (root / "js/modules/topics-articles.js").read_text()
bridge = (root / "js/tools-src/10-topics-and-articles.js").read_text()
registry = (root / "js/tools-src/16-radiation-dose-per-study-and-kvp-mas.js").read_text()
html = (root / "index.html").read_text()
sw = (root / "sw.js").read_text()
checks = {
    "module factory": "RadiEyeTopicsArticlesModule" in module and "function create(deps)" in module,
    "topics and articles APIs": "topics: { open: openTopics" in module and "articles: { open: openArticles" in module,
    "compatibility bridge": "topicsArticlesModule" in bridge,
    "deep-link routing": 'kind === "article" || kind === "topic"' in registry,
    "script loaded before tools": html.index("topics-articles.js") < html.index('src="./js/tools.js"'),
    "service worker precache": "./js/modules/topics-articles.js" in sw,
}
for name, ok in checks.items():
    print(("[OK] " if ok else "[FAIL] ") + name)
if not all(checks.values()):
    raise SystemExit(1)
