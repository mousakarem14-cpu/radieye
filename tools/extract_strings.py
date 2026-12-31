#!/usr/bin/env python3
"""Extracts all reviewable/translatable content from data.json into a single CSV table.

Usage:
  python3 tools/extract_strings.py
  python3 tools/extract_strings.py --out docs/archive/review_strings.csv
"""
import argparse
import csv
import json
import os
import re

WORD_RE = re.compile(r"\S+")


def wc(text):
    return len(WORD_RE.findall(str(text or "").strip()))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--data", default="data.json", help="Path to data.json")
    ap.add_argument("--out", default="docs/archive/review_strings.csv", help="Output CSV path")
    args = ap.parse_args()

    with open(args.data, "r", encoding="utf-8") as f:
        d = json.load(f)

    rows = []
    totals = {}

    def add(section, item_id, field, en_text, ar_text=""):
        s = str(en_text or "").strip()
        if not s:
            return
        words = wc(s)
        totals[section] = totals.get(section, 0) + words
        rows.append([section, item_id, field, s, str(ar_text or "").strip(), words])

    # 1. ORGANS + quizzes
    for o in d.get("ORGANS", []):
        oid = o.get("id", "")
        add("ORGANS_NAME", oid, "en", o.get("en"), o.get("ar"))
        for k in ("sum_en", "xr_en", "ct_en", "mr_en", "us_en", "cn_en"):
            add("ORGANS_TEXT", oid, k, o.get(k))
        for qk in ("q", "q2"):
            q = o.get(qk)
            if isinstance(q, dict):
                add("QUIZ", f"{oid}.{qk}", "text", q.get("text"))
                for idx, opt in enumerate(q.get("opts") or []):
                    add("QUIZ", f"{oid}.{qk}", f"opt_{idx}", opt)
                add("QUIZ", f"{oid}.{qk}", "exp", q.get("exp"))

    # 2. EX projections
    for pid, ex in (d.get("EX") or {}).items():
        if isinstance(ex, dict):
            for k, v in ex.items():
                if isinstance(v, str):
                    add("PROJECTIONS", pid, k, v)
                elif isinstance(v, list):
                    for idx, it in enumerate(v):
                        if isinstance(it, str):
                            add("PROJECTIONS", pid, f"{k}_{idx}", it)

    # 3. CASES
    for idx, c in enumerate(d.get("CASES") or []):
        cid = f"case_{idx:02d}"
        for k in ("title", "modality", "finding", "normalCompare", "pearl", "caption"):
            add("CASES", cid, k, c.get(k))

    # 4. TOPICS
    for tid, t in (d.get("TOPICS") or {}).items():
        if isinstance(t, dict):
            for k, v in t.items():
                if isinstance(v, str):
                    add("TOPICS", tid, k, v)
                elif isinstance(v, list):
                    for idx, it in enumerate(v):
                        if isinstance(it, str):
                            add("TOPICS", tid, f"{k}_{idx}", it)

    # 5. ERR_CASES
    for idx, e in enumerate(d.get("ERR_CASES") or []):
        eid = f"err_{idx:02d}"
        add("ERR_CASES", eid, "scenario", e.get("scenario"))
        for oi, opt in enumerate(e.get("opts") or []):
            add("ERR_CASES", eid, f"opt_{oi}", opt)
        add("ERR_CASES", eid, "why", e.get("why"))

    # 6. PHYS_JOINTS
    for jid, j in (d.get("PHYS_JOINTS") or {}).items():
        if isinstance(j, dict):
            for k, v in j.items():
                if isinstance(v, str):
                    add("PHYS_JOINTS", jid, k, v)

    os.makedirs(os.path.dirname(os.path.abspath(args.out)), exist_ok=True)
    with open(args.out, "w", encoding="utf-8-sig", newline="") as f:
        w = csv.writer(f)
        w.writerow(["section", "item_id", "field", "en_text", "ar_text", "word_count"])
        w.writerows(rows)

    grand = sum(totals.values())
    print(f"Wrote {len(rows)} rows ({grand:,} English words) -> {args.out}")
    for sec, cnt in sorted(totals.items(), key=lambda x: -x[1]):
        print(f"  {sec:14s}: {cnt:,} words")


if __name__ == "__main__":
    main()
