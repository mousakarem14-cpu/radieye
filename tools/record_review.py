#!/usr/bin/env python3
"""Record a clinical review in data.json and content/feed.json from the reviewer's signed form.

  python3 tools/record_review.py review/signoff.json            # dry run: shows what would be written
  python3 tools/record_review.py review/signoff.json --apply    # writes the files, then run tools/build.py

The form (review/signoff.template.json) names the reviewers, the date, what was reviewed, and the items.
A review is recorded only when at least one reviewer name is given (gate rule R2). Nothing is written
for an item that does not exist, so a typo cannot create an empty review.
"""
import argparse
import datetime
import json
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
DATA = ROOT / "data.json"
FEED = ROOT / "content" / "feed.json"


PLACEHOLDERS = ("Full name", "YYYY-MM-DD", "for example", "Corrections you made", "Describe what you reviewed")


def placeholder(text):
    return any(x.lower() in str(text).lower() for x in PLACEHOLDERS)


def fail(msg):
    print("NOT RECORDED:", msg)
    sys.exit(1)


def main(argv=None):
    p = argparse.ArgumentParser()
    p.add_argument("signoff")
    p.add_argument("--apply", action="store_true")
    args = p.parse_args(argv)
    form = json.loads(pathlib.Path(args.signoff).read_text(encoding="utf-8"))

    reviewers = [r.strip() for r in form.get("reviewers", []) if str(r).strip()]
    if any(placeholder(r) for r in reviewers):
        fail("the reviewer field still holds the template text. Put your own name.")
    if not reviewers:
        fail("no reviewer name. A clinical review needs at least one named reviewer.")
    try:
        date = datetime.date.fromisoformat(form.get("date", ""))
    except ValueError:
        fail("date must be YYYY-MM-DD")
    scope = form.get("scope", "")
    if not scope or placeholder(scope):
        fail("scope is empty or still the template text: say what was reviewed")
    stamp = {"date": date.isoformat(), "reviewers": reviewers, "scope": scope}
    if form.get("notes") and not placeholder(form["notes"]):
        stamp["notes"] = form["notes"]

    data = json.loads(DATA.read_text(encoding="utf-8"))
    feed = json.loads(FEED.read_text(encoding="utf-8")) if FEED.exists() else {"articles": []}
    plan = []

    items = form.get("items", {})
    cases = data.get("CASES", [])
    wanted = items.get("cases", [])
    if wanted == "all":
        wanted = list(range(len(cases)))
    for ref in wanted:
        idx = ref if isinstance(ref, int) else next((i for i, c in enumerate(cases) if c.get("title") == ref), None)
        if idx is None or idx >= len(cases):
            fail(f"case not found: {ref!r}")
        cases[idx]["clinical_review"] = dict(stamp)
        plan.append(f"CASES[{idx}] {cases[idx].get('title', '')[:50]}")

    images = data.get("IMAGES", [])
    wanted = items.get("images", [])
    if wanted == "all":
        wanted = list(range(len(images)))
    for idx in wanted:
        if not isinstance(idx, int) or idx >= len(images):
            fail(f"image index not found: {idx!r}")
        images[idx]["clinical_review"] = dict(stamp)
        plan.append(f"IMAGES[{idx}]")

    articles = {a.get("id"): a for a in feed.get("articles", [])}
    for aid in items.get("articles", []):
        if aid not in articles:
            fail(f"article not found in content/feed.json: {aid!r}")
        articles[aid]["clinical_review"] = dict(stamp)
        plan.append(f"article {aid}")

    if not plan:
        fail("no items listed")
    print(f"reviewers: {', '.join(reviewers)} · date {date.isoformat()} · scope: {scope}")
    for line in plan:
        print("  ", line)
    if not args.apply:
        print("dry run. Pass --apply to write, then run: python3 tools/build.py")
        return 0
    DATA.write_text(json.dumps(data, indent=1, ensure_ascii=False) + "\n", encoding="utf-8")
    if feed.get("articles") is not None and FEED.exists():
        FEED.write_text(json.dumps(feed, indent=1, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"recorded {len(plan)} item(s). Now run: python3 tools/build.py && npm run check:static")
    return 0


if __name__ == "__main__":
    sys.exit(main())
