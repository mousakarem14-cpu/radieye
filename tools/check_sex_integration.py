#!/usr/bin/env python3
"""Guard the single male/female body identity across the active RadiEye viewer and tools."""
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]
html = (ROOT / "index.html").read_text(encoding="utf-8")
shared = (ROOT / "js/shared-state.js").read_text(encoding="utf-8")
lab_src = (ROOT / "js/tools-src/13-body-lab.js").read_text(encoding="utf-8")
tools = (ROOT / "js/tools.js").read_text(encoding="utf-8")
rig = (ROOT / "js/rig.js").read_text(encoding="utf-8")

checks = []
def check(name, ok):
    checks.append((name, bool(ok)))

check("shared scene state exposes gender", '"gender"' in shared and "gender: null" in shared)
check("active body seeds shared gender from the resolved model", 'SCENE.set({gender:SEX},"model-seed")' in html)
check("viewer rig uses the resolved central body identity", 'gender:(window.RADIEYE_SEX==="female"?"female":"male")' in html)
check("internal switch has one central helper", "function switchBody(to, returnToLab)" in html and "RADIEYE_SWITCH_SEX=switchBody" in html)
check("female internal switch opts into rig gate", 'params.set("rig","1")' in html)
check("external female URL remains conservatively gated", 'const SEX_FALLBACK=SEX_WANT==="female"&&!SEX_RIG_OK' in html)
check("main tools switch uses central helper", 'switchBody(SEX==="male"?"female":"male",false)' in html)
check("Body Lab switch uses central helper", 'window.RADIEYE_SWITCH_SEX(to, true)' in lab_src)
check("Body Lab generated runtime matches source", 'window.RADIEYE_SWITCH_SEX(to, true)' in tools)
check("Body Lab fallback retains rig flag", 'to === "female" ? "&rig=1" : ""' in lab_src)
check("rig loads sex-specific weights", '"./models/v86/weights-v172-" + g + ".json"' in rig)

for sex in ("male", "female"):
    for layer in ("skin", "muscles", "skeleton", "organs", "vessels"):
        check(f"{sex} {layer} model exists", (ROOT / f"models/v86/{sex}-{layer}.glb").is_file())
    check(f"{sex} rig weights exist", (ROOT / f"models/v86/weights-v172-{sex}.json.gz").is_file())

# A raw sex query must not remain in an active tool switch, or the gate can silently force male.
active_switches = re.findall(r'location\.search\s*=\s*["\'][^"\']*sex=', html)
check("main-page sex switches do not bypass central helper", not active_switches)

for name, ok in checks:
    print(("[OK] " if ok else "[FAIL] ") + name)
failed = [name for name, ok in checks if not ok]
print(f"Sex integration: {len(checks)-len(failed)}/{len(checks)} checks passed")
if failed:
    raise SystemExit(1)
