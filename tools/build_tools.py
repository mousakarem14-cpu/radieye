#!/usr/bin/env python3
"""Build or verify the ordered, single-scope RadiEye tools runtime.

The source fragments intentionally share one IIFE/lexical scope. `--check` is
read-only: it compares the checked-in runtime with the exact bytes that a build
would produce and never overwrites the runtime.
"""
from __future__ import annotations

import argparse
import hashlib
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "js" / "tools-src"
OUTPUT = ROOT / "js" / "tools.js"
ORDER = [
    "00-bootstrap.js",
    "01-3d-layers.js",
    "02-3d-imaging.js",
    "03-imaging-lab.js",
    "04-modality-ladders.js",
    "05-cases.js",
    "06-quiz.js",
    "07-dicom.js",
    "08-dissection.js",
    "09-spotter.js",
    "10-topics-and-articles.js",
    "11-movement-and-progress.js",
    "12-organ-sheet.js",
    "13-body-lab.js",
    "14-muscle-atlas-teeth-measurements-review-due.js",
    "15-review-due-a-real-scheduler.js",
    "16-radiation-dose-per-study-and-kvp-mas.js",
]


def digest(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def expected_runtime() -> bytes:
    if len(ORDER) != len(set(ORDER)):
        raise ValueError("Build order contains duplicate source filenames")
    missing = [name for name in ORDER if not (SOURCE / name).is_file()]
    if missing:
        raise FileNotFoundError("Missing source section(s): " + ", ".join(missing))
    return b"".join((SOURCE / name).read_bytes() for name in ORDER)


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--check", action="store_true",
        help="compare js/tools.js with the expected build without writing files",
    )
    args = parser.parse_args()

    try:
        expected = expected_runtime()
    except (OSError, ValueError) as exc:
        print(f"[FAIL] {exc}", file=sys.stderr)
        return 2

    if args.check:
        if not OUTPUT.is_file():
            print(f"[FAIL] Runtime file is missing: {OUTPUT.relative_to(ROOT)}", file=sys.stderr)
            return 1
        actual = OUTPUT.read_bytes()
        if actual != expected:
            print("[FAIL] js/tools.js is out of sync with js/tools-src/", file=sys.stderr)
            print(f"       expected sha256: {digest(expected)}", file=sys.stderr)
            print(f"       actual   sha256: {digest(actual)}", file=sys.stderr)
            print("       Run `npm run build:tools` to regenerate it.", file=sys.stderr)
            return 1
        print(f"[OK] Runtime matches all {len(ORDER)} source sections (read-only check).")
        print(f"     sha256: {digest(actual)}")
        return 0

    OUTPUT.write_bytes(expected)
    print(f"[OK] Built {OUTPUT.relative_to(ROOT)} from {len(ORDER)} ordered sections.")
    print(f"     sha256: {digest(expected)}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
