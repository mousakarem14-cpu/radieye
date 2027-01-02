#!/usr/bin/env python3
"""Regenerate the inline DATA object in app.html from data.json.

Edit data.json, then run:   python3 tools/build.py
The app reads only the inline copy (it works offline and starts instantly),
so this step must run after every change to data.json.
"""
import json
import pathlib
import re
import sys

root = pathlib.Path(__file__).resolve().parent.parent

import copy as _copy


def public_view(src):
    """What the site may show: data.json minus the TIERS record, with every clinical_action field
    that has no reviewer decision blanked. The source file keeps the full text for review."""
    pub = _copy.deepcopy(src)
    pub.pop("TIERS", None)
    for t in src.get("TIERS", []):
        if t.get("tier") != "clinical_action" or t.get("reviewed"):
            continue
        parts = re.findall(r"[^.\[\]]+|\[\d+\]", t["path"])
        node = pub
        for part in parts[:-1]:
            node = node[int(part[1:-1])] if part.startswith("[") else node[part]
        last = parts[-1]
        if last.startswith("["):
            node[int(last[1:-1])] = ""
        else:
            node[last] = ""
    return pub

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

public = public_view(data)
(root / "data.public.json").write_text(json.dumps(public, indent=1, ensure_ascii=False) + "\n", encoding="utf-8")
payload = json.dumps(public, ensure_ascii=False, separators=(",", ":"))
if "</script" in payload.lower():
    sys.exit("data.json contains '</script'; refusing to build")

page = root / "app.html"  # the inline DATA lives in app.html (index.html loads data.json)
html = page.read_text(encoding="utf-8")
line = re.compile(r"^  const DATA = .*;$", re.M)
found = line.findall(html)
if len(found) != 1:
    sys.exit(f"expected exactly one DATA line in app.html, found {len(found)}")
html = line.sub(lambda _: "  const DATA = " + payload + ";", html, count=1)
page.write_text(html, encoding="utf-8")
print("app.html updated from data.json")
