#!/usr/bin/env python3
"""Source gate for RadiEye, reads content/permissions.json.

Blocking statuses: 'permission unverified', 'attribution missing', 'must come out'.

Modes:
  python3 tools/check_sources.py                      report only, exit 0
  python3 tools/check_sources.py --strict             exit 1 on any blocking entry
  python3 tools/check_sources.py --strict --baseline content/permissions-baseline.json
                                                      exit 1 only on blocking entries
                                                      that are not in the baseline (new ones)

The baseline lists entries that were already blocking when the gate was added. Clear an entry
and remove its id from the baseline; the gate reports baseline ids that are now clean.
"""
import json
import sys
from collections import Counter
from pathlib import Path

BLOCKING = {"permission unverified", "attribution missing", "must come out"}


def arg_value(flag):
    if flag in sys.argv:
        i = sys.argv.index(flag)
        return sys.argv[i + 1] if i + 1 < len(sys.argv) else None
    return None


strict = "--strict" in sys.argv
baseline_path = arg_value("--baseline")
positional = [a for a in sys.argv[1:] if not a.startswith("--") and a != baseline_path]
root = Path(positional[0]) if positional else Path(".")

data = json.loads((root / "content" / "permissions.json").read_text(encoding="utf-8"))
entries = data.get("entries", [])
blocking = [e for e in entries if e.get("status") in BLOCKING]
blocking_ids = {e.get("id") for e in blocking}

print(f"entries: {len(entries)}")
for status, n in Counter(e.get("status") for e in entries).most_common():
    print(f"  {status}: {n}")
print(f"blocking: {len(blocking)}")

if baseline_path:
    base = set(json.loads(Path(baseline_path).read_text(encoding="utf-8")).get("ids", []))
    failing = [e for e in blocking if e.get("id") not in base]
    cleared = sorted(base - blocking_ids)
    print(f"baseline: {len(base)} ids | new blocking: {len(failing)} | baseline now clean: {len(cleared)}")
    for cid in cleared:
        print(f"  remove from baseline (now clean): {cid}")
else:
    failing = blocking
    for (typ, status), n in sorted(Counter((e.get("type"), e.get("status")) for e in blocking).items()):
        print(f"  {typ} / {status}: {n}")

for e in failing:
    print(f"- [{e.get('status')}] {e.get('id')} | {e.get('type')} | {e.get('title')}")
    print(f"    licence: {e.get('licence')} | action: {e.get('action', '')}")

if strict and failing:
    print(f"\nFAIL: {len(failing)} blocking source entr(ies) not cleared.")
    sys.exit(1)
print("\nOK")
