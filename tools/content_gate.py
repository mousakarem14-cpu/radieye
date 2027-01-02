#!/usr/bin/env python3
"""RadiEye content gate: one build check for review status, licences and the single data source.

  python3 tools/content_gate.py --data data.json --app app.html

Exit code 0 when every rule passes, 1 when any rule fails. Run it before every deploy.

Rules
  R1  No legacy `reviewed_on` field. Use `editorial_check` (a check of links, licences, images)
      or `clinical_review` (a date and a named reviewer). Blocks the old ambiguous name.
  R2  A clinical review needs a date AND at least one reviewer name.
  R3  Every item with an image must say its licence in a `licence` field or in its `source` text.
  R4  The REVIEW block must have no images pending licence verification.
  R4  Each image's licence is checked from the image itself. `verified_in_source_text` counts only with a complete record
      (licence, licence_url, file page URL, and an attribution unless the licence needs none).
  R5  app.html's embedded DATA copy must match data.json on the shared sections,
      so the two never disagree about what a student sees.
  R6  Nothing writes into DATA at runtime (no push, no reassignment, no DISC_CASES merge).
  R7  feed.json carries no cases; cases live in data.json only.
  R8  Every feed reference names its licence and the date it was checked.
  R10 An unreviewed clinical_action field is blank in data.public.json (what the site serves).
  R11 (with --publish) every proposed clinical tier has an expert decision.
  R9  A non-commercial licence (NC) is never embedded as an image, and a reference under NC is `use: link only`.
"""
import argparse
import json
import re
import sys

LICENCE = re.compile(r"CC[ -]?(BY|0)|CC BY|Public domain|public domain|licen[cs]e", re.I)
IMAGE_KEYS = ("src",)
SHARED = ("CASES", "REGIONS", "TOPICS", "EX", "IMAGES")


def walk(o, path=""):
    if isinstance(o, dict):
        yield path, o
        for k, v in o.items():
            yield from walk(v, f"{path}/{k}")
    elif isinstance(o, list):
        for n, v in enumerate(o):
            yield from walk(v, f"{path}[{n}]")


def check_data(data):
    fails = []
    for path, o in walk(data):
        if "reviewed_on" in o:
            fails.append(f"R1 {path}: legacy 'reviewed_on' field (rename to editorial_check or clinical_review)")
        if "clinical_review" in o:
            cr = o["clinical_review"] or {}
            if cr.get("date") and not cr.get("reviewers"):
                fails.append(f"R2 {path}: clinical_review has a date but no reviewer name")
        if "src" in o and not o.get("src"):
            continue  # a case with no image yet is allowed; the page shows a sentence instead
        if any(k in o for k in IMAGE_KEYS) and "src" in o:
            has_licence = bool(o.get("licence") or o.get("license")) or bool(LICENCE.search(str(o.get("source", ""))))
            if not has_licence:
                fails.append(f"R3 {path}: image '{o.get('src', '')[:60]}' has no licence in 'licence' or 'source'")
    for path, o in walk(data):
        if "src" in o and o.get("src"):
            fails += check_image_record(path, o)
    if "images_pending_license_verification" in data.get("REVIEW", {}):
        fails.append("R4 REVIEW: stored count 'images_pending_license_verification' still present (computed from images now)")
    return fails


RUNTIME_WRITE = re.compile(r"DATA\.[A-Za-z_]\w*\.push\(|DATA\.[A-Za-z_]\w*\s*=(?!=)|DATA\.[A-Za-z_]\w*\s*=\s*[\w.]+\.concat\(|\bDISC_CASES\b")


def check_no_runtime_writes(app_html):
    """R6: nothing may write into DATA after it is built. Content comes only from data.json."""
    fails = []
    for m in RUNTIME_WRITE.finditer(app_html):
        line = app_html.count("\n", 0, m.start()) + 1
        fails.append(f"R6 app.html line {line}: runtime write to content ({m.group(0)[:40]}); content must come only from data.json")
    return fails


def check_feed(feed_path):
    """R7: feed.json may not carry cases. R8: every feed reference names its licence and when it was checked."""
    import os
    if not feed_path or not os.path.exists(feed_path):
        return []
    feed = json.load(open(feed_path, encoding="utf-8"))
    fails = []
    if feed.get("cases"):
        fails.append(f"R7 feed.json has {len(feed['cases'])} case(s); cases must live in data.json, which the gate checks")
    for n, ref in enumerate(feed.get("references", []) or []):
        missing = [k for k in ("licence", "checked") if not ref.get(k)]
        title = str(ref.get("title", ref.get("url", n)))[:60]
        if missing:
            fails.append(f"R8 feed.references[{n}] '{title}': missing {', '.join(missing)}")
        if is_non_commercial(ref.get("licence")) and ref.get("use") != "link only":
            fails.append(f"R9 feed.references[{n}] '{title}': non-commercial licence ({ref.get('licence')}) must have use = 'link only'")
    return fails


ACCEPTED_STATUS = {"verified_in_source_text", "verified_on_file_page"}
NO_ATTRIBUTION = re.compile(r"CC0|public domain", re.I)


def is_non_commercial(licence_text):
    return bool(re.search(r"\bNC\b|-NC", str(licence_text or ""), re.I))


def check_image_record(path, o):
    """R4 + R9 for one image or case with a src.
    verified_in_source_text is accepted only when the record is complete:
    licence, licence_url, file page URL, and an attribution unless the licence needs none.
    A non-commercial licence may not be embedded at all (R9)."""
    fails = []
    status = o.get("license_status")
    if status not in ACCEPTED_STATUS:
        fails.append(f"R4 {path}: image licence not verified (license_status = {status or 'missing'})")
        return fails
    lic = o.get("licence") or o.get("license")
    missing = []
    if not lic: missing.append("licence")
    if not o.get("licence_url"): missing.append("licence_url")
    if not o.get("page"): missing.append("page (file page URL)")
    if lic and not NO_ATTRIBUTION.search(str(lic)) and not o.get("attribution"):
        missing.append("attribution")
    if missing:
        fails.append(f"R4 {path}: incomplete licence record, missing {', '.join(missing)}")
    if is_non_commercial(lic):
        fails.append(f"R9 {path}: non-commercial licence ({lic}) may not be embedded as an image")
    return fails


import re as _re


def _resolve(node, path):
    for part in _re.findall(r"[^.\[\]]+|\[\d+\]", path):
        node = node[int(part[1:-1])] if part.startswith("[") else node[part]
    return node


def check_tiers(source, public):
    """R10: an unreviewed clinical_action field must be blank in the public copy."""
    fails = []
    for t in source.get("TIERS", []):
        if t.get("tier") == "clinical_action" and not t.get("reviewed"):
            try:
                shown = _resolve(public, t["path"])
            except (KeyError, IndexError, TypeError, ValueError):
                fails.append(f"R10 {t['path']}: path not found in the public copy")
                continue
            if shown:
                fails.append(f"R10 {t['path']}: clinical_action text is visible in the public copy")
    return fails


def check_publish(source):
    """R11 (publish only): every proposed clinical tier must have an expert decision."""
    open_ = [t["path"] for t in source.get("TIERS", []) if t.get("tier") == "proposed"]
    return [f"R11 {p}: clinical tier still proposed, the expert has not decided" for p in open_]


def load_inline_data(app_html):
    """Pull the JSON literal assigned to `const DATA = {...};` out of app.html."""
    m = re.search(r"const DATA\s*=\s*", app_html)
    if not m:
        return None
    start = m.end()
    depth, i, in_str, esc = 0, start, False, False
    while i < len(app_html):
        c = app_html[i]
        if in_str:
            if esc: esc = False
            elif c == "\\": esc = True
            elif c == '"': in_str = False
        else:
            if c == '"': in_str = True
            elif c == "{": depth += 1
            elif c == "}":
                depth -= 1
                if depth == 0:
                    try:
                        return json.loads(app_html[start:i + 1])
                    except ValueError:
                        return None
        i += 1
    return None


def check_single_source(data, app_html):
    inline = load_inline_data(app_html)
    if inline is None:
        return ["R5 app.html: could not read the inline DATA literal to compare"]
    fails = []
    for key in SHARED:
        if key in data and key in inline and data[key] != inline[key]:
            fails.append(f"R5 '{key}' differs between data.json and app.html's inline DATA")
    return fails


def main(argv=None):
    p = argparse.ArgumentParser(description="RadiEye content gate")
    p.add_argument("--data", default="data.json")
    p.add_argument("--app", default="app.html")
    p.add_argument("--feed", default="content/feed.json")
    p.add_argument("--public", default="data.public.json", help="the copy the site serves (built from --data)")
    p.add_argument("--publish", action="store_true", help="also require every clinical tier to be decided")
    args = p.parse_args(argv)
    data = json.load(open(args.data, encoding="utf-8"))
    app_html = open(args.app, encoding="utf-8", errors="replace").read()
    public = json.load(open(args.public, encoding="utf-8")) if args.public and __import__("os").path.exists(args.public) else data
    fails = check_data(data) + check_single_source(public, app_html) + check_tiers(data, public)
    if args.publish:
        fails += check_publish(data)
    fails += check_no_runtime_writes(app_html)
    fails += check_feed(args.feed)
    if fails:
        print(f"GATE FAILED: {len(fails)} issue(s)")
        for f in fails[:60]:
            print("  -", f)
        if len(fails) > 60:
            print(f"  ... and {len(fails) - 60} more")
        return 1
    print("GATE PASSED")
    return 0


if __name__ == "__main__":
    sys.exit(main())
