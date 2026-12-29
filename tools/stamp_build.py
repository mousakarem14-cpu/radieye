#!/usr/bin/env python3
"""Write the build line the pages show, derived from the pages themselves.

The old line carried a commit sha patched in by hand after the commit existed, so it lagged by one
version the moment anything else shipped. This writes a build id that is a hash of the shipped page
text with the build line itself removed: it changes whenever the pages change, it cannot lag, and
anyone can recompute it from the two files.
"""
import hashlib, re, sys, datetime, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
FILES = ["index.html", "app.html"]
VERSION = "v287"

META = re.compile(r'<meta name="radieye-build" content="[^"]*">\n?')
JS = re.compile(r'<script>window\.RADIEYE_BUILD="[^"]*";</script>\n?')

def stripped(text):
    return JS.sub("", META.sub("", text))

def build_id():
    h = hashlib.sha256()
    for name in FILES:
        h.update(stripped((ROOT / name).read_text(encoding="utf-8")).encode("utf-8"))
    return h.hexdigest()[:7]

def stamp_text():
    now = datetime.datetime.now(datetime.timezone.utc)
    return "%s \u00b7 %s UTC \u00b7 %s" % (VERSION, now.strftime("%Y-%m-%d %H:%M"), build_id())

def main():
    text = stamp_text()
    if "--check" in sys.argv:
        print(text); return
    for name in FILES:
        p = ROOT / name
        s = p.read_text(encoding="utf-8")
        s = JS.sub("", META.sub("", s))
        if "<title>" in s:
            s = s.replace("<title>", '<meta name="radieye-build" content="%s">\n<script>window.RADIEYE_BUILD="%s";</script>\n<title>' % (text, text), 1)
        p.write_text(s, encoding="utf-8")
    print(text)

main()
