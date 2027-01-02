from pathlib import Path
root = Path(__file__).resolve().parents[1]
module = root / 'js/modules/modality-ladders.js'
bridge = (root / 'js/tools-src/04-modality-ladders.js').read_text()
registry = (root / 'js/tools-src/16-radiation-dose-per-study-and-kvp-mas.js').read_text()
html = (root / 'index.html').read_text()
sw = (root / 'sw.js').read_text()
assert module.exists()
s = module.read_text()
for token in ['RadiEyeModalityLaddersModule', 'function create(deps)', 'function load()', 'function detail(L)', 'function render()', 'function open()']:
    assert token in s, token
assert 'RadiEyeModalityLaddersModule.create' in bridge
assert 'modalityLaddersModule.close' in registry
assert './js/modules/modality-ladders.js' in html
assert './js/modules/modality-ladders.js' in sw
print('Modality ladders module integration: OK')
