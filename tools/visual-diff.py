#!/usr/bin/env python3
"""Per-frame visual diff for tools/visual-regression.mjs.

Compares the frames a run just captured (tools/visual-baselines/current/) against the baselines kept on disk
(tools/visual-baselines/<viewport>/, not committed) and prints a number per frame: the share of pixels that
changed by more than the colour tolerance. Exit status 1 if any frame is over the threshold, so a build can
fail on it.

Usage: python3 tools/visual-diff.py [baselines-dir] [threshold-percent]
"""
import json
import os
import sys

from PIL import Image, ImageChops

TOL = 12  # per-channel tolerance, so antialiasing and font hinting do not read as change


def diff_one(a_path, b_path):
    a = Image.open(a_path).convert("RGB")
    b = Image.open(b_path).convert("RGB")
    if a.size != b.size:
        return None, "size changed %s -> %s" % (a.size, b.size)
    d = ImageChops.difference(a, b).convert("L")
    total = a.size[0] * a.size[1]
    changed = sum(d.histogram()[TOL:])
    return 100.0 * changed / total, ""


def main():
    root = sys.argv[1] if len(sys.argv) > 1 else os.path.join("tools", "visual-baselines")
    threshold = float(sys.argv[2]) if len(sys.argv) > 2 else 0.5
    if not os.path.isdir(root):
        print("no baselines at %s: run the harness with --update first" % root)
        return 2
    frames = []
    for dirpath, dirnames, filenames in os.walk(root):
        if os.path.basename(dirpath) == "current" or os.sep + "current" + os.sep in dirpath + os.sep:
            continue
        for f in sorted(filenames):
            if f.endswith(".png"):
                full = os.path.join(dirpath, f)
                frames.append(os.path.relpath(full, root))
    if not frames:
        print("no baseline frames under %s" % root)
        return 2
    rows, failed = [], 0
    for rel in sorted(frames):
        base_file = os.path.join(root, rel)
        cur_file = os.path.join(root, "current", rel)
        vp, name = rel.split(os.sep)[0], os.path.splitext(os.path.basename(rel))[0]
        if not os.path.exists(cur_file):
            rows.append((vp, name, None, "no frame captured this run"))
            failed += 1
            continue
        pct, note = diff_one(base_file, cur_file)
        rows.append((vp, name, pct, note))
        if pct is None or pct > threshold:
            failed += 1
    print("%-10s %-24s %9s  %s" % ("viewport", "frame", "changed", "note"))
    for vp, name, pct, note in rows:
        p = "n/a" if pct is None else "%.3f%%" % pct
        print("%-10s %-24s %9s  %s" % (vp, name, p, note))
    print("\n%d/%d frames within %s%%" % (len(rows) - failed, len(rows), threshold))
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
