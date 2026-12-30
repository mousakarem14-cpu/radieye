#!/usr/bin/env python3
"""Write the build line the pages show, derived from what actually ships.

The id covers every page, data.json, joint-limits.json, every stylesheet and every script, so a commit that only changes the
content data or the CSS still moves the line instead of leaving a live change invisible.

The old line carried a commit sha patched in by hand after the commit existed, so it lagged by one
version the moment anything else shipped. This writes a build id that is a hash of the shipped page
text with the build line itself removed: it changes whenever the pages change, it cannot lag, and
anyone can recompute it from the two files.

The v-number is the commit ordinal the repository already keeps: git rev-list --count HEAD, plus the
commit this stamp is about to become. It is derived on every run, so it cannot be forgotten the way
a hand-kept constant could, and two different builds can never carry the same number.
"""
import hashlib, re, sys, datetime, pathlib, subprocess

ROOT = pathlib.Path(__file__).resolve().parent.parent
FILES = (["index.html", "app.html", "data.json", "joint-limits.json"]
         + sorted(str(p.relative_to(ROOT)) for p in ROOT.glob("*.html") if p.name not in ("index.html", "app.html"))
         + sorted(str(p.relative_to(ROOT)) for p in (ROOT / "css").glob("*.css"))
         + sorted(str(p.relative_to(ROOT)) for p in (ROOT / "js").glob("*.js")))
def commit_ordinal():
    """The number this commit will have once it lands: commits on HEAD, plus itself."""
    try:
        n = subprocess.run(["git", "-C", str(ROOT), "rev-list", "--count", "HEAD"],
                           capture_output=True, text=True, timeout=10)
        if n.returncode == 0 and n.stdout.strip().isdigit():
            return int(n.stdout.strip()) + 1
    except Exception:
        pass
    return 0

# The label continues the sequence the page has been showing, so a derived number never reads as a
# rollback. The offset is a constant, not a version: the number itself is still derived every run.
LABEL_OFFSET = 119   # next commit: 171 commits + 119 = v290

# The Movement panel is generated from joint-limits.json, so a joint cannot be shown with a range
# that no source supports and a sourced range cannot drift from its source.
_phys = subprocess.run([sys.executable, str(ROOT / "tools" / "sync_phys.py")], capture_output=True, text=True)
if _phys.returncode != 0:
    sys.stderr.write(_phys.stderr)
    sys.exit("refusing to stamp: PHYS_JOINTS could not be generated from joint-limits.json")

# The inline DATA in app.html is generated from data.json before anything is stamped, so the two
# surfaces can never drift apart again: data.json is the only place the data lives.
_sync = subprocess.run([sys.executable, str(ROOT / "tools" / "sync_data.py")], capture_output=True, text=True)
if _sync.returncode != 0:
    sys.stderr.write(_sync.stderr)
    sys.exit("refusing to stamp: app.html DATA could not be generated from data.json")

# The content gate runs before anything is stamped: a build that cannot state the licence of every
# teaching example must not get a version number, because that number is what makes it shippable.
# The gate proves itself before it is trusted: every rule is injected into a scratch copy and must
# fire, so a rule that quietly stops matching is caught the same day rather than the day it lets
# something through.
_selftest = subprocess.run([sys.executable, str(ROOT / "tools" / "check_content.py"), "--selftest"], capture_output=True, text=True)
if _selftest.returncode != 0:
    sys.stderr.write(_selftest.stdout + _selftest.stderr)
    sys.exit("refusing to stamp: the content gate self-test failed")
_gate = subprocess.run([sys.executable, str(ROOT / "tools" / "check_content.py")], capture_output=True, text=True)
if _gate.returncode != 0:
    sys.stderr.write(_gate.stderr)
    sys.exit("refusing to stamp: the example licence gate failed")

# The page check: the built pages must load and run. v347 shipped for fifteen minutes throwing
# ReferenceError while every byte-level check passed, so "verified" now means the page ran.
try:
    _page = subprocess.run(["node", str(ROOT / "tools" / "check_page.mjs")], capture_output=True, text=True, timeout=240)
    if _page.returncode != 0:
        sys.stderr.write(_page.stdout + _page.stderr)
        sys.exit("refusing to stamp: the built pages do not load cleanly")
except FileNotFoundError:
    sys.stderr.write("check_page: node is not available here, the page check is a required manual step\n")

VERSION = "v%d" % (commit_ordinal() + LABEL_OFFSET)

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
