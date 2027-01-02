#!/usr/bin/env python3
"""Static integration checks for the standalone 3D Imaging runtime module."""
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]
module = ROOT / "js/modules/imaging-3d.js"
bridge = ROOT / "js/tools-src/02-3d-imaging.js"
index = (ROOT / "index.html").read_text(encoding="utf-8")
sw = (ROOT / "sw.js").read_text(encoding="utf-8")
registry = (ROOT / "js/tools-src/16-radiation-dose-per-study-and-kvp-mas.js").read_text(encoding="utf-8")

assert module.is_file(), "Standalone Imaging module is missing"
source = module.read_text(encoding="utf-8")
for token in ("RadiEyeImagingModule", "function open()", "function close()", "function render()", "window.RadiEye3D"):
    assert token in source, f"Imaging module contract missing: {token}"
assert "var openImaging = window.RadiEyeImagingModule.open" in bridge.read_text(encoding="utf-8")
assert "close: closeImaging" in registry, "Imaging registry must use its own close handler"
assert index.index("./js/tool-config.js") < index.index("./js/modules/imaging-3d.js") < index.index("./js/tools.js"), "Script load order is invalid"
assert '"./js/modules/imaging-3d.js"' in sw, "Service worker must precache the module"
print("[OK] Imaging module registration, script order, API bridge and service-worker precache")
