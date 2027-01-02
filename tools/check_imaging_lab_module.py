from pathlib import Path
root = Path(__file__).resolve().parents[1]
module = root / 'js/modules/imaging-lab.js'
bridge = (root / 'js/tools-src/03-imaging-lab.js').read_text()
registry = (root / 'js/tools-src/16-radiation-dose-per-study-and-kvp-mas.js').read_text()
html = (root / 'index.html').read_text()
sw = (root / 'sw.js').read_text()
assert module.exists()
s = module.read_text()
for token in ['RadiEyeImagingLabModule', 'function create(deps)', 'function imgsFor(organ)', 'function render()', 'function open()', 'forPart:', 'warm: warm']:
    assert token in s, token
assert 'RadiEyeImagingLabModule.create' in bridge
assert 'getData: function () { return DATA; }' in bridge
assert 'imagingLabModule.close' in registry and 'imagingLabModule.forPart' in registry
assert './js/modules/imaging-lab.js' in html
assert './js/modules/imaging-lab.js' in sw
assert html.index('./js/modules/imaging-lab.js') < html.index('./js/tools.js')
print('Imaging Lab module integration: OK')
