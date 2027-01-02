#!/usr/bin/env python3
"""Export a clean public-safe RadiEye build directory WITHOUT data.json or internal dev files.

Usage:
    python3 tools/export_public_repo.py --out /path/to/clean-public-dir

Push ONLY the generated directory to a fresh public repo (no old git history containing data.json).
"""
import argparse, shutil, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

# Explicitly excluded from public deployment
EXCLUDE_EXACT = {
    "data.json",
    "backend/radieye.db",
    ".env",
    "review-console.html",
    "firestore.rules",
    "jsconfig.json",
    "review/R11-clinical-review-sheet.csv",
}
EXCLUDE_DIRS = {
    ".git",
    ".github",
    "__pycache__",
    "node_modules",
    "tools",
}

def main():
    ap = argparse.ArgumentParser(description="Export public-safe RadiEye build without data.json")
    ap.add_argument("--out", required=True, help="Output directory (must be outside this repo)")
    args = ap.parse_args()

    out = Path(args.out).resolve()
    if out == ROOT or ROOT in out.parents:
        print("Error: --out must be outside the source repository.", file=sys.stderr)
        sys.exit(2)
    if out.exists():
        shutil.rmtree(out)
    out.mkdir(parents=True, exist_ok=True)

    copied = 0
    skipped = 0
    for src in ROOT.rglob("*"):
        if src.is_dir():
            continue
        rel = src.relative_to(ROOT).as_posix()
        parts = set(src.relative_to(ROOT).parts[:-1])
        if rel in EXCLUDE_EXACT or (parts & EXCLUDE_DIRS):
            skipped += 1
            continue
        dst = out / rel
        dst.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(src, dst)
        copied += 1

    # Sanity checks
    assert not (out / "data.json").exists(), "SECURITY FAIL: data.json leaked into export!"
    assert (out / "data.public.json").exists(), "ERROR: data.public.json missing from export!"
    print(f"[OK] Exported {copied} public files to {out} (skipped {skipped} private/dev files)")
    print("[OK] Confirmed data.json is NOT present and data.public.json IS present.")

if __name__ == "__main__":
    main()
