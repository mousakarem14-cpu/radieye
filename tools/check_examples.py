#!/usr/bin/env python3
"""Gate: every teaching example must record the licence of the image it teaches from.

An example is a claim about a picture we show. If its licence is not written down next to it, we
cannot say what we are allowed to do with that picture, so the release stops here instead of
shipping it. Radiopaedia case ids are refused outright: their terms are non-commercial and this
site may be sold.

  python3 tools/check_examples.py          # exit 1 and list every offending example
"""
import json
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
data = json.loads((ROOT / "data.json").read_text(encoding="utf-8"))

missing, blocked = [], []
total = 0
for organ in data.get("ORGANS", []):
    for ex in organ.get("examples") or []:
        total += 1
        title = ex.get("title") or "(untitled)"
        if not str(ex.get("licence") or "").strip():
            missing.append(f"{organ.get('id')}: {title}")
        blob = json.dumps(ex).lower()
        if "radiopaedia" in blob:
            blocked.append(f"{organ.get('id')}: {title}")

if missing:
    print("examples with no recorded licence:", file=sys.stderr)
    for m in missing:
        print("  " + m, file=sys.stderr)
if blocked:
    print("examples citing Radiopaedia, whose terms are non-commercial:", file=sys.stderr)
    for b in blocked:
        print("  " + b, file=sys.stderr)
if missing or blocked:
    sys.exit(1)

print(f"examples: {total}, all with a recorded licence, none from a non-commercial source")
