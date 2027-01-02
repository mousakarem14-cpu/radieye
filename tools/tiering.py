#!/usr/bin/env python3
"""Clinical tiers for the text in data.json: which sentences tell a student to act clinically.

  python3 tools/tiering.py suggest            # propose tiers from keyword rules (writes TIERS, tier = "proposed")
  python3 tools/tiering.py pack --out F.csv   # reviewer sheet: one row per text field, with its path
  python3 tools/tiering.py decide --csv F.csv # apply the reviewer's expert_decision column
  python3 tools/tiering.py status             # counts, and what is still open

Tiers, per text field (a path such as "CASES[3].pearl" or "REGIONS.neck.seek"):
  proposed         the keyword rules flagged it; not hidden; blocks publishing until decided
  caution          tells the student to stop or see a clinician; always shown, with the review badge
  ok               reviewed, nothing clinical to do; shown
  clinical_action tells the student what to do clinically; hidden in the public copy until reviewed
  reviewed         the reviewer approved the wording of a clinical_action field; shown

build.py writes data.public.json from data.json with unreviewed clinical_action fields blanked.
Only data.json is edited by hand or by these commands; data.public.json is generated.
"""
import argparse
import csv
import json
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
SOURCE = ROOT / "data.json"
LADDERS = ROOT / "content" / "ladders.json"

ACTION = re.compile(r"\b(give|administer|dose|dosage|mg|mL|contraindicat\w*|allerg\w*|eGFR|metformin|avoid|do not|don't|never|should be|must|before (giving|injecting|scanning|the scan)|check (the|for|before))\b", re.I)
CAUTION = re.compile(r"\b(urgent\w*|emergenc\w*|seek|see (a|your) (doctor|professional|physician|clinician)|call (911|999|112|108)|stop if|red flags?|immediately|get (medical|urgent)|go to (the )?(emergency|a&e))\b", re.I)
SKIP_KEYS = {"src", "page", "url", "id", "yMin", "yMax", "licence", "licence_url", "license_status", "editorial_check",
             "clinical_review", "source", "attribution", "rootBasis", "reviewed_on", "checked", "yt", "tg", "doi", "TIERS"}
URL_LIKE = re.compile(r"^(https?://|\.{0,2}/|[\w.-]+\.(webp|jpg|png|glb|json|js|html)$)")


def leaves(node, path=""):
    if isinstance(node, dict):
        for k, v in node.items():
            if k in SKIP_KEYS:
                continue
            yield from leaves(v, f"{path}.{k}" if path else k)
    elif isinstance(node, list):
        for i, v in enumerate(node):
            yield from leaves(v, f"{path}[{i}]")
    elif isinstance(node, str):
        if len(node.strip()) >= 3 and not URL_LIKE.match(node.strip()):
            yield path, node


def get(node, path):
    for part in re.findall(r"[^.\[\]]+|\[\d+\]", path):
        if part.startswith("["):
            node = node[int(part[1:-1])]
        else:
            node = node[part]
    return node


def load():
    return json.loads(SOURCE.read_text(encoding="utf-8"))


def save(data):
    SOURCE.write_text(json.dumps(data, indent=1, ensure_ascii=False) + "\n", encoding="utf-8")


def tiers_by_path(data):
    return {t["path"]: t for t in data.get("TIERS", [])}


def cmd_suggest(_args):
    data = load()
    existing = tiers_by_path(data)
    found = [path for path, text in list(leaves(data)) if ACTION.search(text) and path not in existing]
    data.setdefault("TIERS", []).extend({"path": path, "tier": "proposed", "reviewed": False} for path in found)
    added = len(found)
    save(data)
    print(f"proposed tiers added: {added} (total TIERS: {len(data.get('TIERS', []))})")


def cmd_status(_args):
    data = load()
    from collections import Counter
    c = Counter((t["tier"], bool(t.get("reviewed"))) for t in data.get("TIERS", []))
    print("TIERS by (tier, reviewed):", dict(c))
    open_ = [t["path"] for t in data.get("TIERS", []) if t["tier"] == "proposed"]
    print("still to decide:", len(open_))


def cmd_pack(args):
    data = load()
    tiers = tiers_by_path(data)
    rows = []
    for path, text in leaves(data):
        t = tiers.get(path, {})
        tier = "proposed" if ACTION.search(text) else "caution" if CAUTION.search(text) else "none"
        rows.append([path.split(".")[0].split("[")[0], path, text.replace("\n", " ").strip(), tier,
                     t.get("tier", ""), "", ""])
    if LADDERS.exists():
        lad = json.loads(LADDERS.read_text(encoding="utf-8"))
        for i, l in enumerate(lad.get("ladders", [])):
            for j, st in enumerate(l.get("steps", [])):
                for k, v in st.items():
                    if isinstance(v, str) and len(v) >= 3:
                        rows.append(["LADDERS (manual, not in data.json)", f"ladders[{i}].steps[{j}].{k}", v.replace("\n", " "),
                                     "proposed" if ACTION.search(v) else "caution" if CAUTION.search(v) else "none", "", "", ""])
    with open(args.out, "w", encoding="utf-8-sig", newline="") as f:
        w = csv.writer(f)
        w.writerow(["section", "path", "text", "suggested_tier (keyword rules, expert decides)", "current_tier",
                    "expert_decision (ok | caution | clinical_action | reviewed | fix | remove)", "expert_note"])
        w.writerows(rows)
    print(f"wrote {args.out}: {len(rows)} rows")


DECISION = {"ok": ("ok", True), "caution": ("caution", True),
            "clinical_action": ("clinical_action", False), "reviewed": ("clinical_action", True)}


def cmd_decide(args):
    data = load()
    tiers = tiers_by_path(data)
    applied, manual = 0, []
    with open(args.csv, encoding="utf-8-sig", newline="") as f:
        for row in csv.DictReader(f):
            path = (row.get("path") or "").strip()
            decision = (row.get("expert_decision (ok | caution | clinical_action | reviewed | fix | remove)") or "").strip().lower()
            if not decision:
                continue
            if not path:
                manual.append(f"{row.get('section','?')}: {decision} (no path; edit by hand)")
                continue
            if decision in DECISION:
                tier, reviewed = DECISION[decision]
                entry = tiers.get(path)
                if entry is None:
                    entry = {"path": path}
                    data.setdefault("TIERS", []).append(entry)
                    tiers[path] = entry
                entry.update({"tier": tier, "reviewed": reviewed})
                if row.get("expert_note"):
                    entry["note"] = row["expert_note"].strip()
                applied += 1
            else:
                manual.append(f"{path}: {decision} (edit the text in data.json by hand, then decide again)")
    save(data)
    print(f"decisions applied: {applied}")
    for m in manual:
        print("  needs a person:", m)


def main(argv=None):
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = p.add_subparsers(dest="cmd", required=True)
    sub.add_parser("suggest").set_defaults(fn=cmd_suggest)
    sub.add_parser("status").set_defaults(fn=cmd_status)
    sp = sub.add_parser("pack"); sp.add_argument("--out", required=True); sp.set_defaults(fn=cmd_pack)
    sp = sub.add_parser("decide"); sp.add_argument("--csv", required=True); sp.set_defaults(fn=cmd_decide)
    args = p.parse_args(argv)
    args.fn(args)
    return 0


if __name__ == "__main__":
    sys.exit(main())
