#!/usr/bin/env python3
"""Rewrite the inline DATA object inside app.html from data.json.

app.html used to carry its own hand-kept copy of the data, so the app and the landing page drifted
apart: data.json had 21 cases and app.html 16, and the five disc cases existed on one surface only.
The copy is now generated, so data.json is the only place the data lives.

  python3 tools/sync_data.py          # rewrite, then report what it wrote
  python3 tools/sync_data.py --check  # exit 1 if app.html is out of date
"""
import json
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
data = json.loads((ROOT / "data.json").read_text(encoding="utf-8"))
payload = json.dumps(data, ensure_ascii=False, separators=(",", ":"))
if "</script" in payload.lower():
    sys.exit("data.json contains '</script'; refusing to write it into a page")

page = ROOT / "app.html"
html = page.read_text(encoding="utf-8")
m = re.search(r'const DATA = ', html)
if not m:
    sys.exit("no 'const DATA = ' in app.html")
start = html.index("{", m.end())

# walk the object to its matching brace, skipping strings and escapes
i, depth, in_str, esc = start, 0, False, False
while i < len(html):
    ch = html[i]
    if in_str:
        if esc:
            esc = False
        elif ch == "\\":
            esc = True
        elif ch == '"':
            in_str = False
    else:
        if ch == '"':
            in_str = True
        elif ch == "{":
            depth += 1
        elif ch == "}":
            depth -= 1
            if depth == 0:
                break
    i += 1
end = i + 1
old = html[start:end]
new = html[:start] + payload + html[end:]

if "--check" in sys.argv:
    if old != payload:
        print("app.html DATA is out of date with data.json", file=sys.stderr)
        sys.exit(1)
    print("app.html DATA matches data.json")
    sys.exit(0)

page.write_text(new, encoding="utf-8")

# assert what landed: the two surfaces must carry the same cases and the same images
back = page.read_text(encoding="utf-8")
i = back.index("{", back.index("const DATA = "))
depth, in_str, esc, j = 0, False, False, i
while j < len(back):
    ch = back[j]
    if in_str:
        if esc:
            esc = False
        elif ch == "\\":
            esc = True
        elif ch == '"':
            in_str = False
    else:
        if ch == '"':
            in_str = True
        elif ch == "{":
            depth += 1
        elif ch == "}":
            depth -= 1
            if depth == 0:
                break
    j += 1
inline = json.loads(back[i:j + 1])
for key in ("CASES", "IMAGES"):
    a, b = len(inline.get(key) or []), len(data.get(key) or [])
    if a != b:
        sys.exit(f"app.html DATA has {a} {key} but data.json has {b}")
cases = len(data.get("CASES") or [])
print(f"app.html DATA written from data.json: {cases} cases, {len(data.get('ORGANS') or [])} organs")
