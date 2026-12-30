#!/usr/bin/env python3
"""Two pre-release checks, ported from the outside audit and adapted to this tree.

1. js/tools.js must not declare the same top-level function twice. A second declaration silently
   replaces the first, which is how two different implementations of one name once shipped at the
   same time and the older one kept winning.
2. The Arabic UI dictionary must be a real, parseable object with more than 50 entries. A truncated
   or empty table is what makes a translated page quietly fall back to English.

Run from the repository root: python3 tools/audit_app.py
Exit code is 1 if anything fails, 0 otherwise.
"""
import collections, json, pathlib, re, subprocess, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
errors = []


def check(cond, msg):
    print(("[OK]   " if cond else "[FAIL] ") + msg)
    if not cond:
        errors.append(msg)


# 1. duplicate top-level declarations in js/tools.js
src = (ROOT / "js" / "tools.js").read_text(encoding="utf-8")
names = re.findall(r"^  function\s+([A-Za-z0-9_$]+)\s*\(", src, re.M)
names += re.findall(r"^  (?:var|let|const)\s+([A-Za-z0-9_$]+)\s*=\s*function\b", src, re.M)
dups = sorted(k for k, v in collections.Counter(names).items() if v > 1)
check(not dups, "js/tools.js: %d top-level declarations, duplicates=%s" % (len(names), dups or "none"))

# 2. AR_UI parses and carries a usable number of entries
probe = ("import('./js/ar-dicts.js').then(m=>{const k=Object.keys(m.AR_UI||{});"
         "console.log(JSON.stringify({n:k.length,sample:k.slice(0,3)}))})"
         ".catch(e=>console.log(JSON.stringify({err:String(e&&e.message)})))")
r = subprocess.run(["node", "--input-type=module", "-e", probe], cwd=str(ROOT),
                   capture_output=True, text=True)
try:
    out = json.loads(r.stdout.strip().splitlines()[-1])
except Exception:
    out = {"err": (r.stdout + r.stderr).strip().splitlines()[-1:] or "no output"}
if "err" in out:
    check(False, "js/ar-dicts.js: AR_UI parses: %s" % out["err"])
else:
    check(out["n"] > 50, "js/ar-dicts.js: AR_UI entries %d (>50), first keys %s" % (out["n"], out.get("sample")))

sys.exit(1 if errors else 0)
