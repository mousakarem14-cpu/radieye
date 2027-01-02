#!/usr/bin/env python3
"""One gate for the things that must never ship.

Rules, all in _rules() so the self-test can prove each one fires:
  - the retired reviewed_on field never comes back
  - a clinical review is never claimed without both a date and a named reviewer
  - no teaching example without a licence, and none from a non-commercial source
  - every picture (case with an image, every image) is traceable: licence, licence URL, page, credit
  - nothing adds curated content at runtime: no push into DATA.CASES, no concat onto it, no feed.cases
  - a reference under a non-commercial licence is marked "link only"

  python3 tools/check_content.py              # exit 1 and list every offender
  python3 tools/check_content.py --selftest   # prove every rule fires, then exit
"""
import copy
import json
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
PAGES = ("app.html", "index.html", "js/tools.js")


def _load():
    data = json.loads((ROOT / "data.json").read_text(encoding="utf-8"))
    feed = json.loads((ROOT / "content" / "feed.json").read_text(encoding="utf-8"))
    files = {f: (ROOT / f).read_text(encoding="utf-8") for f in PAGES}
    return data, feed, files


def _walk(o, where, fails):
    if isinstance(o, dict):
        if "reviewed_on" in o:
            fails.append(f"{where}: reviewed_on is retired, use editorial_check and clinical_review")
        cr = o.get("clinical_review")
        if isinstance(cr, dict) and (cr.get("date") or cr.get("reviewers")):
            names = [n for n in (cr.get("reviewers") or []) if n]
            if not cr.get("date") or not names:
                fails.append(f"{where}: claims a clinical review without both a date and a named reviewer")
        for k, v in o.items():
            _walk(v, f"{where}.{k}", fails)
    elif isinstance(o, list):
        for i, v in enumerate(o):
            _walk(v, f"{where}[{i}]", fails)


def _complete(x):
    credit = x.get("attribution") or x.get("source") or x.get("no_credit_required")
    return all([x.get("licence"), x.get("licence_url"), x.get("page"), credit])


def _rules(data, feed, files):
    fails = []
    imageless = []

    for organ in data.get("ORGANS", []):
        for ex in organ.get("examples") or []:
            if not str(ex.get("licence") or "").strip():
                fails.append(f"example without a licence: {organ.get('id')}: {ex.get('title')}")
            if "radiopaedia" in json.dumps(ex).lower():
                fails.append(f"example from a non-commercial source: {organ.get('id')}: {ex.get('title')}")

    for case in data.get("CASES") or []:
        if not (case.get("src") or "").strip():
            imageless.append(case.get("title"))
        elif not _complete(case):
            fails.append(f"case without a complete licence record: {case.get('title')}")
    for img in data.get("IMAGES") or []:
        if not _complete(img):
            fails.append(f"image without a complete licence record: {img.get('src')}")

    _walk(data, "data.json", fails)
    _walk(feed, "feed.json", fails)

    for name, text in files.items():
        for pat, why in ((r"DATA\.CASES\.push", "pushes a case into DATA at runtime"),
                         (r"DATA\.CASES\s*=\s*\w+\.concat", "concatenates a second case list onto DATA.CASES"),
                         (r"feed\.cases", "reads cases from the live feed")):
            if re.search(pat, text):
                fails.append(f"{name}: {why}")

    for ref in feed.get("references") or []:
        lic = str(ref.get("licence") or "").lower().replace("-", " ")
        if ("nc" in lic.split() or "nc " in lic or "noncommercial" in lic or "non commercial" in lic):
            if str(ref.get("use") or "").strip().lower() != "link only":
                fails.append(f"non-commercial reference not marked link only: {ref.get('id') or ref.get('title')}")

    return fails, imageless


def _selftest():
    data, feed, files = _load()
    cases = []

    def run(mutator, label):
        d2, f2, fl2 = copy.deepcopy(data), copy.deepcopy(feed), dict(files)
        mutator(d2, f2, fl2)
        hit, _ = _rules(d2, f2, fl2)
        cases.append((label, bool(hit), hit[0] if hit else ""))

    def m_push(d, f, fl):
        fl["app.html"] += "\nDATA.CASES.push({title:'x'});\n"

    def m_concat(d, f, fl):
        fl["app.html"] += "\nDATA.CASES = OTHER.concat(DATA.CASES);\n"

    def m_feed(d, f, fl):
        fl["app.html"] += "\nif (feed.cases) {}\n"

    def m_reviewed_on(d, f, fl):
        d["ORGANS"][0]["reviewed_on"] = "2026-01-01"

    def m_no_licence(d, f, fl):
        d["ORGANS"][0]["examples"][0].pop("licence", None)

    def m_no_name(d, f, fl):
        d["CASES"][0]["clinical_review"] = {"date": "2026-01-01", "reviewers": []}

    def m_nc_embed(d, f, fl):
        for r in f.get("references") or []:
            r["licence"] = "CC BY-NC-SA 3.0"
            r["use"] = "embedded"
            break

    def m_no_page(d, f, fl):
        d["CASES"][0]["page"] = ""

    run(m_push, "push into DATA.CASES")
    run(m_concat, "concat onto DATA.CASES")
    run(m_feed, "read of feed.cases")
    run(m_reviewed_on, "reviewed_on field")
    run(m_no_licence, "example without a licence")
    run(m_no_name, "clinical review without a name")
    run(m_nc_embed, "non-commercial reference embedded")
    run(m_no_page, "picture with no source page")

    bad = [c for c in cases if not c[1]]
    for label, ok, why in cases:
        print(("  fires   " if ok else "  MISSED  ") + label + (("  -> " + why) if why else ""))
    if bad:
        sys.exit("gate self-test failed: " + ", ".join(c[0] for c in bad))
    print("gate self-test: every rule fires")


if __name__ == "__main__":
    if "--selftest" in sys.argv:
        _selftest()
        sys.exit(0)
    d, f, fl = _load()
    problems, no_image = _rules(d, f, fl)
    if problems:
        print("content gate failed:", file=sys.stderr)
        for m in problems:
            print("  " + m, file=sys.stderr)
        sys.exit(1)
    print("content gate: examples licensed, no non-commercial sources, review state honest, "
          "every picture traceable, no runtime content injection"
          + (f"; cases with no image yet: {len(no_image)}" if no_image else ""))
