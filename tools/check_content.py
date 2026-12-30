#!/usr/bin/env python3
"""One gate for the things that must never ship: an example without a licence, a review claimed
without a named reviewer, and the retired reviewed_on field coming back.

  python3 tools/check_content.py     # exit 1 and list every offender
"""
import json
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
fails = []

data = json.loads((ROOT / "data.json").read_text(encoding="utf-8"))
feed = json.loads((ROOT / "content" / "feed.json").read_text(encoding="utf-8"))

def walk(o, where):
    if isinstance(o, dict):
        if "reviewed_on" in o:
            fails.append(f"{where}: reviewed_on is retired, use editorial_check and clinical_review")
        cr = o.get("clinical_review")
        if isinstance(cr, dict) and (cr.get("date") or cr.get("reviewers")):
            names = cr.get("reviewers") or []
            if not cr.get("date") or not [n for n in names if n]:
                fails.append(f"{where}: claims a clinical review without both a date and a named reviewer")
        for k, v in o.items():
            walk(v, f"{where}.{k}")
    elif isinstance(o, list):
        for i, v in enumerate(o):
            walk(v, f"{where}[{i}]")

for organ in data.get("ORGANS", []):
    for ex in organ.get("examples") or []:
        if not str(ex.get("licence") or "").strip():
            fails.append(f"example without a licence: {organ.get('id')}: {ex.get('title')}")
        if "radiopaedia" in json.dumps(ex).lower():
            fails.append(f"example from a non-commercial source: {organ.get('id')}: {ex.get('title')}")

walk(data, "data.json")
walk(feed, "feed.json")

for f in ("data.json", "content/feed.json"):
    text = (ROOT / f).read_text(encoding="utf-8")
    if re.search(r'"reviewed_on"', text):
        fails.append(f"{f}: the retired field name reviewed_on is still in the file")

if fails:
    print("content gate failed:", file=sys.stderr)
    for m in fails:
        print("  " + m, file=sys.stderr)
    sys.exit(1)
print("content gate: examples licensed, no non-commercial sources, review state honest")
