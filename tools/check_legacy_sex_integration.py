#!/usr/bin/env python3
"""Guard the legacy app's male/female selection and shared-scene publication."""
from pathlib import Path
import re
ROOT = Path(__file__).resolve().parents[1]
app = (ROOT / "app.html").read_text(encoding="utf-8")
shared = (ROOT / "js/shared-state.js").read_text(encoding="utf-8")
checks = []
def check(name, ok):
    checks.append((name, bool(ok)))
    print(("[OK] " if ok else "[FAIL] ") + name)

check("legacy viewer reads the sex query at startup", 'const SEX_PARAM = (/[?&]sex=(male|female)' in app)
check("legacy viewer publishes the resolved sex globally", "window.RADIEYE_SEX = viewerGender" in app)
check("legacy viewer publishes gender into shared scene state", "S.set(patch, origin)" in app and "gender: viewerGender" in app)
check("legacy body switch republishes gender", 'viewerGender = c.dataset.gender; setGenderChips(); publishLegacyGender("model")' in app)
check("legacy startup seed includes gender", re.search(r'S\.set\(\{[\s\S]{0,500}?gender:\s*viewerGender', app) is not None)
check("shared scene schema includes gender", '"gender"' in shared and 'gender: null' in shared)
check("both generated model-card choices remain available", '["male", "female"].forEach(function (g)' in app)
check("female legacy topbar source remains conservatively hidden pending runtime validation", 'data-gender="female"' in app and 'hidden style="display:none"' in app)
for sex in ("male", "female"):
    check(f"{sex} rig weights file exists", (ROOT / f"models/v86/weights-v172-{sex}.json.gz").is_file())
failed = [name for name, ok in checks if not ok]
print(f"Legacy sex integration: {len(checks)-len(failed)}/{len(checks)} checks passed")
raise SystemExit(1 if failed else 0)
