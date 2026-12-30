#!/usr/bin/env python3
"""Generate DATA.PHYS_JOINTS in data.json from joint-limits.json.

The landing page's Movement panel used to carry a hand-kept list of eight joints with no source.
joint-limits.json holds 28 joints with sourced records, so the panel is generated from it: every
joint appears, every range carries the source it came from, and a movement with no sourced value is
declared as such rather than filled in.

  python3 tools/sync_phys.py          # rewrite PHYS_JOINTS in data.json
  python3 tools/sync_phys.py --check  # exit 1 if it is out of date
"""
import json
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
limits = json.loads((ROOT / "joint-limits.json").read_text(encoding="utf-8"))
sources = limits.get("sources") or {}


def label(movement):
    return str(movement).replace("_", " ").strip().capitalize()


def best(records):
    """Prefer a whole-population, whole-adult, active mean: the one a reader can apply to anybody."""
    def score(r):
        s = 0
        if r.get("sex") in (None, "", "all"):
            s += 8
        if str(r.get("age_band") or "").lower() in ("adult_all", "all", "adults", ""):
            s += 4
        if r.get("statistic") == "mean":
            s += 2
        if r.get("motion_type") == "active":
            s += 1
        if r.get("value") is not None:
            s += 1
        return s
    usable = [r for r in records if r.get("value") is not None and r.get("unit", "degrees") == "degrees"]
    return sorted(usable, key=score, reverse=True)[0] if usable else None


def source_label(sid):
    s = sources.get(sid) or {}
    journal = s.get("journal") or s.get("title") or sid
    year = s.get("year")
    lic = s.get("licence")
    out = str(journal) + (f" {year}" if year else "")
    if lic:
        out += f" ({lic})"
    return out


joints = {}
for j in limits.get("joints") or []:
    ranges, used = [], set()
    for mv in j.get("movements") or []:
        rec = best(mv.get("records") or [])
        if not rec:
            continue
        v = round(float(rec["value"]))
        sid = rec.get("source") or ""
        if sid:
            used.add(sid)
        ranges.append([label(mv.get("movement")), [0, v], source_label(sid)])
    if not ranges:
        joints[j["id"]] = {"name": j.get("name") or j["id"], "ranges": [],
                           "info": "No sourced range for this joint yet."}
        continue
    unsourced = [u.get("movement") for u in (j.get("unsourced") or []) if u.get("movement")]
    info = "Sources: " + "; ".join(sorted({source_label(s) for s in used})) if used else "No sourced range yet."
    if unsourced:
        info += " No sourced value for: " + ", ".join(label(m) for m in unsourced) + "."
    joints[j["id"]] = {"name": j.get("name") or j["id"], "ranges": ranges, "info": info}

data_path = ROOT / "data.json"
data = json.loads(data_path.read_text(encoding="utf-8"))
if "--check" in sys.argv:
    if data.get("PHYS_JOINTS") != joints:
        print("PHYS_JOINTS is out of date with joint-limits.json", file=sys.stderr)
        sys.exit(1)
    print(f"PHYS_JOINTS matches joint-limits.json: {len(joints)} joints")
    sys.exit(0)

data["PHYS_JOINTS"] = joints
data_path.write_text(json.dumps(data, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
print(f"PHYS_JOINTS written: {len(joints)} joints, "
      f"{sum(len(v['ranges']) for v in joints.values())} sourced ranges")
