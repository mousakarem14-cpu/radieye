#!/usr/bin/env python3
"""Static integration checks for the shared Anatomy Layers / Dissection module."""
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]
module = ROOT / "js/modules/anatomy-layers-dissection.js"
index = (ROOT / "index.html").read_text(encoding="utf-8")
sw = (ROOT / "sw.js").read_text(encoding="utf-8")
registry = (ROOT / "js/tools-src/16-radiation-dose-per-study-and-kvp-mas.js").read_text(encoding="utf-8")
layers = (ROOT / "js/tools-src/01-3d-layers.js").read_text(encoding="utf-8")
dissect = (ROOT / "js/tools-src/08-dissection.js").read_text(encoding="utf-8")
assert module.is_file(), "Shared Anatomy Layers / Dissection module is missing"
source = module.read_text(encoding="utf-8")
for token in ("RadiEyeAnatomyLayersModule", "function openLayers()", "function openDissect()", "function renderLayers()", "function renderDissect()", "function close()", "window.RadiEye3D"):
    assert token in source, f"Module contract missing: {token}"
assert "var openLayers = window.RadiEyeAnatomyLayersModule.openLayers" in layers
assert "var closeAnatomyLayers = window.RadiEyeAnatomyLayersModule.close" in layers
assert "var openDissect = window.RadiEyeAnatomyLayersModule.openDissect" in dissect
assert "layers: { open: openLayers, close: closeAnatomyLayers" in registry
assert "dissect: { open: openDissect, close: closeAnatomyLayers" in registry
assert index.index("./js/tool-config.js") < index.index("./js/modules/anatomy-layers-dissection.js") < index.index("./js/tools.js"), "Script load order is invalid"
assert '"./js/modules/anatomy-layers-dissection.js"' in sw, "Service worker must precache the module"
print("[OK] Anatomy layers/dissection module registration, shared state, script order and precache")
