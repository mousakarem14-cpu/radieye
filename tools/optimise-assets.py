#!/usr/bin/env python3
"""Turn the heavy PNGs under assets/ into WebP and point every reference at the new file.

Re-runnable: it converts only what is still a PNG, deletes the PNG once the WebP is
written, and rewrites references only where the .webp actually exists, so running it
again after new images land is safe. Needs Pillow for the conversion.

    python3 tools/optimise-assets.py            # convert + rewrite
    python3 tools/optimise-assets.py --dry-run  # report what it would do
"""
import os
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
ASSETS = ROOT / "assets"
REF_FILES = ["data.json", "content/ladders.json", "content/feed.json",
             "content/permissions.json", "articles.js", "app.html", "index.html"]
QUALITY = 82


def rel(p: Path) -> str:
    return str(p.relative_to(ROOT)).replace(os.sep, "/")


def convert(dry: bool):
    made, saved = [], 0
    for png in sorted(ASSETS.rglob("*.png")):
        webp = png.with_suffix(".webp")
        if dry:
            made.append((png, png.stat().st_size, 0))
            continue
        if not webp.exists() or webp.stat().st_mtime < png.stat().st_mtime:
            from PIL import Image
            im = Image.open(png)
            im.save(webp, "WEBP", quality=QUALITY, method=6)
        saved += png.stat().st_size - webp.stat().st_size
        made.append((png, png.stat().st_size, webp.stat().st_size))
        png.unlink()
    return made, saved


def rewrite(pairs, dry: bool):
    touched = {}
    for name in REF_FILES:
        fp = ROOT / name
        if not fp.exists():
            continue
        text = fp.read_text(encoding="utf-8")
        new = text
        for old, newp in pairs:
            if newp and (ROOT / newp).exists():
                new = new.replace(old, newp)
        if new != text:
            hits = sum(text.count(old) for old, newp in pairs if newp)
            touched[name] = hits
            if not dry:
                fp.write_text(new, encoding="utf-8")
    return touched


def main():
    dry = "--dry-run" in sys.argv
    made, saved = convert(dry)
    pairs = [(rel(p), rel(p.with_suffix(".webp"))) for p, _, _ in made]
    touched = rewrite(pairs, dry)
    for p, before, after in made:
        print(f"{rel(p)}: {before // 1024} KB -> {after // 1024} KB" if after else f"{rel(p)}: {before // 1024} KB (dry)")
    print(f"converted {len(made)} files, saved {saved // 1024} KB")
    for name, hits in touched.items():
        print(f"rewrote {hits} references in {name}")
    # the JSON files must still parse after a rewrite
    if not dry:
        import json
        for name in ("data.json", "content/ladders.json", "content/feed.json", "content/permissions.json"):
            fp = ROOT / name
            if fp.exists():
                json.loads(fp.read_text(encoding="utf-8"))
                print(f"{name}: still valid JSON")


if __name__ == "__main__":
    main()
