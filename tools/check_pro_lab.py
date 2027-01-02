#!/usr/bin/env python3
"""Static integrity guard for pro-lab.html: DOM IDs, local image refs, and inline JS syntax."""
import re, subprocess, sys, tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
html = (ROOT / "pro-lab.html").read_text(encoding="utf-8")

checks = []
def check(name, ok):
    checks.append((name, bool(ok)))

# 1. DOM IDs
ids = set(re.findall(r'\bid=["\']([^"\']+)["\']', html))
refs = set(re.findall(r'\$\(\s*["\']([^"\']+)["\']\s*\)', html))
missing_ids = sorted(r for r in refs if r not in ids)
check(f"All {len(refs)} $() DOM IDs exist (missing: {missing_ids})", not missing_ids)

# 2. Static local image paths inside pro-lab.html (CMP_PAIRS, etc.)
img_paths = sorted(set(re.findall(r'["\'](\./(?:img|assets)/[^"\']+)["\']', html)))
missing_imgs = [p for p in img_paths if not (ROOT / p[2:]).is_file()]
check(f"All {len(img_paths)} local image refs exist (missing: {missing_imgs})", not missing_imgs)

# 3. Inline <script> syntax via node --check
blocks = re.findall(r'<script>(.*?)</script>', html, re.S)
check("Has inline <script> block", len(blocks) >= 1)
for i, b in enumerate(blocks):
    with tempfile.NamedTemporaryFile("w", suffix=".js", delete=False) as tf:
        tf.write(b); p = tf.name
    r = subprocess.run(["node", "--check", p], capture_output=True, text=True)
    Path(p).unlink(missing_ok=True)
    check(f"Inline script #{i+1} passes node --check", r.returncode == 0)

# 4. All 8 tabs exist
for tid in ("pos", "app", "rep", "share", "sync", "spec", "osce", "cmp"):
    check(f"Tab panel #tab-{tid} present", f'id="tab-{tid}"' in html)

failed = [n for n, ok in checks if not ok]
for n, ok in checks:
    print(("[OK] " if ok else "[FAIL] ") + n)
if failed:
    sys.exit(1)
print(f"Pro Lab guard: {len(checks)}/{len(checks)} checks passed")
