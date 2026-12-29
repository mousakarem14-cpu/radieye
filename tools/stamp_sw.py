#!/usr/bin/env python3
"""Stamp the service worker cache name from the files it precaches.

The cache name must change whenever a precached file changes, otherwise the browser keeps the
old worker (sw.js byte-identical) and a returning visitor is served the old index.html from the
cache. Forgetting to bump a hand-written version number is exactly how that happens, so the name
is derived from the content instead: run this after any change to a precached file, before
committing.

    python3 tools/stamp_sw.py           # stamp
    python3 tools/stamp_sw.py --check   # exit 1 if the stamp is stale
"""
import hashlib
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SW = os.path.join(ROOT, "sw.js")


def precache_list(sw_text):
    """Every path in the CORE list of sw.js, in order."""
    m = re.search(r"const CORE = \[(.*?)\];", sw_text, re.S)
    if not m:
        raise SystemExit("sw.js: no CORE list found")
    body = m.group(1)
    return [p for p in re.findall(r'"([^"]+)"', body)]


def digest(paths):
    h = hashlib.sha1()
    for rel in paths:
        if rel in ("./", "/", ""):
            rel = "index.html"
        p = os.path.join(ROOT, rel.lstrip("./"))
        if not os.path.isfile(p):
            continue
        h.update(rel.encode("utf-8"))
        with open(p, "rb") as f:
            h.update(f.read())
    return h.hexdigest()[:10]


def main():
    text = open(SW, encoding="utf-8").read()
    name = "radieye-home-" + digest(precache_list(text))
    new = re.sub(r'const CACHE = "[^"]+";', 'const CACHE = "%s";' % name, text, count=1)
    check = "--check" in sys.argv
    if check:
        if new != text:
            print("stale: sw.js says %s, content hashes to %s" % (re.search(r'const CACHE = "([^"]+)"', text).group(1), name))
            return 1
        print("fresh: " + name)
        return 0
    if new != text:
        open(SW, "w", encoding="utf-8").write(new)
        print("stamped " + name)
    else:
        print("already " + name)
    return 0


if __name__ == "__main__":
    sys.exit(main())
