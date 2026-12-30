#!/usr/bin/env python3
"""Regenerate the inline DATA object in index.html from data.json.

Edit data.json, then run:   python3 tools/build.py
The app reads only the inline copy (it works offline and starts instantly),
so this step must run after every change to data.json.
"""
import json
import pathlib
import re
import sys

root = pathlib.Path(__file__).resolve().parent.parent
data = json.loads((root / "data.json").read_text(encoding="utf-8"))

# Every example must carry the licence of the image it teaches from. An example without one is
# a defect, not a warning: we cannot show an image whose terms we have not recorded.
missing = []
for organ in data.get("ORGANS", []):
    for ex in organ.get("examples") or []:
        if not str(ex.get("licence") or "").strip():
            missing.append(f"{organ.get('id')}: {ex.get('title')}")
if missing:
    sys.exit("examples without a recorded licence (add \"licence\" to each):\n  " + "\n  ".join(missing))

payload = json.dumps(data, ensure_ascii=False, separators=(",", ":"))
if "</script" in payload.lower():
    sys.exit("data.json contains '</script'; refusing to build")

page = root / "index.html"
html = page.read_text(encoding="utf-8")
line = re.compile(r"^  const DATA = .*;$", re.M)
found = line.findall(html)
if len(found) != 1:
    sys.exit(f"expected exactly one DATA line in index.html, found {len(found)}")
html = line.sub(lambda _: "  const DATA = " + payload + ";", html, count=1)
page.write_text(html, encoding="utf-8")
print("index.html updated from data.json")
