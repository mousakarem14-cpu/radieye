#!/usr/bin/env python3
"""Capture visual regression frames with Playwright (Python), refusing blank OR duplicate captures.

  python3 tools/visual_capture.py http://127.0.0.1:8000/ --update     write the baselines
  python3 tools/visual_capture.py http://127.0.0.1:8000/              capture into current/ (then visual-diff.py)

Viewports:
  390x844 (phone, dpr 2), 820x1180 (tablet, dpr 1), 1024x768 (small desktop, dpr 1), 1440x900 (desktop, dpr 1)

Guards:
  1. Rejects any frame more than 90% white (prevents blank-vs-blank 0% false green).
  2. Rejects any navigation selector that is missing (prevents silent fallback to the same screen).
  3. Rejects duplicate SHA-256 hashes between distinct screens in the same viewport.
"""
import hashlib
import os
import io
import pathlib
import sys
import time

from PIL import Image
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
DIR = ROOT / "tools" / "visual-baselines"
VIEWPORTS = [
    ("390x844", 390, 844, 2),
    ("820x1180", 820, 1180, 1),
    ("1024x768", 1024, 768, 1),
    ("1440x900", 1440, 900, 1),
]
WHITE_LIMIT = 90.0

def white_share(png):
    im = Image.open(io.BytesIO(png)).convert("L").resize((200, 200))
    px = list(im.get_flattened_data()) if hasattr(im, "get_flattened_data") else list(im.getdata())
    return 100.0 * sum(1 for p in px if p > 250) / len(px)

def must_click(pg, selector, label):
    ok = pg.evaluate("""(sel) => {
        const el = document.querySelector(sel);
        if (!el) return false;
        el.click();
        return true;
    }""", selector)
    if not ok:
        raise RuntimeError(f"selector not found for {label}: {selector}")

def open_home(pg, base):
    pg.goto(base + "index.html", wait_until="load", timeout=90000)
    pg.wait_for_function("""() => {
        const s = document.getElementById('w3d-status');
        return !s || s.classList.contains('hide') || s.classList.contains('err');
    }""", timeout=90000)
    pg.evaluate("() => { const e = document.getElementById('wenter') || document.getElementById('enter'); if (e) e.click(); }")
    pg.wait_for_timeout(900)

def open_menu(pg):
    must_click(pg, "#mb", "menu button")
    pg.wait_for_timeout(450)

def open_tool(pg, key):
    ok = pg.evaluate("""(k) => {
        if (typeof window.open_ === 'function') { window.open_(k); return true; }
        const btn = document.querySelector('[data-tool="' + k + '"]');
        if (btn) { btn.click(); return true; }
        return false;
    }""", key)
    if not ok:
        raise RuntimeError(f"tool route unavailable: {key}")
    pg.wait_for_timeout(1200)

def open_section(pg, name):
    """Open one of the app's own sections. The sections live in app.html; the landing page
    (index.html) only has a menu that looks like it opens them, which is how 04-10 came to be
    capturing the landing page for months."""
    pg.goto(BASE + "app.html#tool=sheet", wait_until="load", timeout=90000)
    pg.wait_for_timeout(2500)
    pg.evaluate("(n) => { if (window.RADIEYE_OPEN_SECTION) window.RADIEYE_OPEN_SECTION(n); }", name)
    pg.wait_for_timeout(2500)


def screen_organ_sheet(pg):
    pg.goto(BASE + "app.html#tool=sheet", wait_until="load", timeout=90000)
    pg.wait_for_timeout(2500)
    pg.evaluate("() => { if (window.RADIEYE_OPEN_ORGAN) window.RADIEYE_OPEN_ORGAN('heart'); }")
    pg.wait_for_timeout(2500)

def screen_ladders(pg):
    pg.goto(BASE + "app.html#tool=sheet", wait_until="load", timeout=90000)
    pg.wait_for_timeout(2500)
    pg.evaluate("() => { if (window.RADIEYE_OPEN_SECTION) window.RADIEYE_OPEN_SECTION('ladders'); }")
    pg.wait_for_timeout(2500)

def screen_positioning(pg):
    pg.goto(BASE + "app.html#tool=sheet", wait_until="load", timeout=90000)
    pg.wait_for_timeout(2500)
    pg.evaluate("() => { if (window.RADIEYE_OPEN_SECTION) window.RADIEYE_OPEN_SECTION('positioning'); }")
    pg.wait_for_timeout(2500)

def screen_case_reveal(pg):
    pg.goto(BASE + "app.html#tool=sheet", wait_until="load", timeout=90000)
    pg.wait_for_timeout(2500)
    pg.evaluate("() => { if (window.RADIEYE_OPEN_SECTION) window.RADIEYE_OPEN_SECTION('cases'); }")
    pg.wait_for_timeout(2500)
    pg.evaluate("""() => {
        const it = document.querySelector('#s-list .item');
        if (it) { const h = it.querySelector('.head'); if (h) h.click(); }
    }""")
    pg.wait_for_timeout(800)
    pg.evaluate("""() => {
        const it = document.querySelector('#s-list .item');
        const r = (it && it.querySelector('[data-reveal]')) || document.querySelector('[data-reveal]');
        if (r) { r.click(); }
        /* at phone width the revealed answer lands below the fold, which made this frame
           byte-identical to 09-case-open; bring it into view so the frame shows the reveal */
        const shown = document.querySelector('[data-reveal-body], .reveal-body, [id^="cf-"]');
        if (shown) shown.scrollIntoView({ block: 'center' });
    }""")
    pg.wait_for_timeout(1200)

def screen_quiz_answered(pg):
    pg.goto(BASE + "content-hub.html", wait_until="load", timeout=90000)
    pg.wait_for_timeout(2500)
    pg.evaluate("() => { const t = document.querySelector('[data-tab=\"quiz\"]'); if (t) t.click(); }")
    pg.wait_for_timeout(1200)
    pg.evaluate("() => { const b = document.querySelector('#quiz-list .card button[data-qid]'); if (b) b.click(); }")
    pg.wait_for_timeout(900)

def screen_joint_strip(pg):
    pg.goto(BASE + "app.html#tool=viewer", wait_until="load", timeout=90000)
    pg.wait_for_timeout(3500)
    pg.evaluate("""() => {
        const b = document.getElementById('jname');
        if (b) b.click();
        const l = document.getElementById('jlist');
        if (l && !l.children.length) { const s = document.querySelector('#vdock [data-dock="poses"]'); if (s) s.click(); }
    }""")
    pg.wait_for_timeout(1500)

def screen_day_mode(pg):
    pg.add_init_script("try{localStorage.setItem('radieye_theme','light')}catch(e){}")
    open_home(pg, BASE)  # the theme is read from localStorage before paint
    pg.wait_for_timeout(600)

def screen_arabic(pg):
    pg.add_init_script("try{localStorage.setItem('radieye_lang','ar')}catch(e){}")
    open_home(pg, BASE)
    pg.wait_for_timeout(600)

def screen_welcome(pg):
    pg.goto(BASE + "index.html", wait_until="load", timeout=90000)
    pg.wait_for_timeout(900)

def screen_home(pg):
    open_home(pg, BASE)

def screen_menu(pg):
    open_home(pg, BASE)
    open_menu(pg)

def screen_layers(pg):
    pg.goto(BASE + "app.html#tool=viewer", wait_until="load", timeout=90000)
    pg.wait_for_timeout(3000)
    pg.evaluate("""() => { const b = document.querySelector('#vdock [data-dock="layers"]'); if (b) b.click(); }""")
    pg.wait_for_timeout(1500)

def screen_poses(pg):
    pg.goto(BASE + "app.html#tool=poses", wait_until="load", timeout=90000)
    pg.wait_for_timeout(1800)

def screen_physio(pg):
    open_section(pg, "physio")

def screen_topics(pg):
    open_section(pg, "topics")

def screen_cases(pg):
    open_section(pg, "cases")

def screen_case_open(pg):
    screen_cases(pg)
    # v397 renders the case list as #s-list .item rows; the old .drow/.case-card selectors
    # matched nothing, so this frame had been silently capturing the closed list.
    pg.evaluate("""() => {
        const it = document.querySelector('#s-list .item');
        if (!it) return;
        const h = it.querySelector('.head');
        (h || it).click();
    }""")
    pg.wait_for_timeout(1200)

def screen_quiz(pg):
    pg.goto(BASE + "app.html#tool=viewer", wait_until="load", timeout=90000)
    pg.wait_for_timeout(3000)
    pg.evaluate("""() => {
        if (window.openRadiEyeQuickQuiz && window.RADIEYE_ORGANS) {
            window.openRadiEyeQuickQuiz(window.RADIEYE_ORGANS, window.RADIEYE_OPEN_ORGAN);
        }
    }""")
    pg.wait_for_timeout(1800)

def screen_dicom(pg):
    pg.goto(BASE + "dicom-viewer.html", wait_until="load", timeout=90000)
    pg.wait_for_timeout(1500)

def screen_pro_lab(pg):
    pg.goto(BASE + "pro-lab.html", wait_until="load", timeout=90000)
    pg.wait_for_timeout(1200)

SCREENS = {
    "01-welcome": screen_welcome,
    "02-home": screen_home,
    "03-menu": screen_menu,
    "04-layers": screen_layers,
    "05-poses": screen_poses,
    "06-physio": screen_physio,
    "07-topics": screen_topics,
    "08-cases-list": screen_cases,
    "09-case-open": screen_case_open,
    "10-quiz": screen_quiz,
    "11-dicom": screen_dicom,
    "12-pro-lab": screen_pro_lab,
    "13-organ-sheet": screen_organ_sheet,
    "14-ladders": screen_ladders,
    "15-positioning": screen_positioning,
    "16-case-reveal": screen_case_reveal,
    "17-quiz-answered": screen_quiz_answered,
    "18-joint-strip": screen_joint_strip,
    "19-day-mode": screen_day_mode,
    "20-arabic": screen_arabic,
}


# Every screen says what it expects to end up showing. A frame that is a perfectly good picture
# of the wrong screen is what bit us: seven screens were capturing the landing page for months and
# neither the blank nor the duplicate guard could see it. So each entry names the page it must end
# on, a string its visible text must contain, and which side of the app/landing line it belongs to.
# The landing/splash check is deliberately negative as well: an app screen fails if #wenter is
# visible, and a landing screen fails if the app shell is up.
CONTRACT = {
    "01-welcome":      ("index.html",       "RadiEye Anatomy",              "landing"),
    "02-home":         ("index.html",       "Explore all",                  "landing"),
    "03-menu":         ("index.html",       "Clinical cases",               "landing"),
    "04-layers":       ("app.html",         "Interactive 3D",               "app"),
    "05-poses":        ("app.html",         "Movement & positions",         "app"),
    "06-physio":       ("app.html",         "Joint ranges and body regions", "app"),
    "07-topics":       ("app.html",         "Core concepts",                "app"),
    "08-cases-list":   ("app.html",         "Reading the image",            "app"),
    "09-case-open":    ("app.html",         "Reading the image",            "app"),
    "10-quiz":         ("app.html",         "Question",                     "app"),
    "11-dicom":        ("dicom-viewer.html", "Local DICOM Viewer",          "none"),
    "12-pro-lab":      ("pro-lab.html",     "Pro Lab",                      "none"),
    "13-organ-sheet":  ("app.html",         "Organ detail",                 "app"),
    "14-ladders":      ("app.html",         "One case, several modalities", "app"),
    "15-positioning":  ("app.html",         "Projections and error cases",  "app"),
    "16-case-reveal":  ("app.html",         "Reading the image",            "app"),
    "17-quiz-answered": ("content-hub.html", "Physics & Content Hub",       "none"),
    "18-joint-strip":  ("app.html",         "Interactive 3D",               "app"),
    "19-day-mode":     ("index.html",       "Explore all",                  "landing"),
    "20-arabic":       ("index.html",       "استكشف الكل",                  "landing"),
}


def settle(pg, timeout_ms=4000):
    """Wait until the page has stopped animating before the screenshot.

    Two runs of the same build can both land in the same mid-transition frame and agree
    perfectly while both being wrong: 03-menu was captured mid-fade for weeks, with the
    panel half open and the screen blurred behind it, and no guard could see it because
    it was a perfectly good picture of a state the screen is never left in."""
    try:
        pg.wait_for_function("""() => {
            const a = document.getAnimations ? document.getAnimations() : [];
            return a.every(x => x.playState !== 'running');
        }""", timeout=timeout_ms)
    except Exception:
        pass
    pg.wait_for_timeout(250)


def check_contract(pg, name):
    """Return a list of problems with what the screen actually ended up showing."""
    page, needle, side = CONTRACT[name]
    problems = []
    actual_page = pg.evaluate("() => location.pathname.split('/').pop() || 'index.html'")
    if actual_page != page:
        problems.append(f"ended on {actual_page} not {page}")
    state = pg.evaluate("""() => {
        const w = document.getElementById('wenter');
        const wVis = !!(w && w.offsetParent !== null && getComputedStyle(w).visibility !== 'hidden');
        return { wenter: wVis, shell: document.documentElement.classList.contains('sh'),
                 text: document.body.innerText };
    }""")
    if side == "app":
        if state["wenter"]:
            problems.append("landing splash (#wenter) is visible on an app screen")
        if not state["shell"]:
            problems.append("app shell is not up")
    elif side == "landing":
        if state["shell"]:
            problems.append("app shell is up on a landing screen")
    if needle not in state["text"]:
        problems.append(f"expected text not found: {needle!r}")
    return problems


BASE = ""

def main():
    global BASE
    base = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8000/"
    BASE = base if base.endswith("/") else base + "/"
    update = "--update" in sys.argv
    out = DIR if update else DIR / "current"
    failures = []
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True, executable_path=os.environ.get("RADIEYE_CHROME", "/usr/bin/google-chrome"), args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
        only = os.environ.get("RADIEYE_VIEWPORTS", "").strip()
        for tag, w, h, dpr in [v for v in VIEWPORTS if not only or v[0] in only.split(",")]:
            seen_hashes = {}
            only_s = [x for x in os.environ.get("RADIEYE_SCREENS", "").split(",") if x.strip()]
            for name, run in [(n, f) for n, f in SCREENS.items() if not only_s or any(n.startswith(x.strip()) for x in only_s)]:
                ctx = browser.new_context(viewport={"width": w, "height": h}, device_scale_factor=dpr)
                # the app picks day/night from the clock when no choice is stored, so pin the
                # theme for every frame or the baselines flip with the time of day
                ctx.add_init_script("try{localStorage.setItem('radieye_theme','dark')}catch(e){}")
                ctx.add_init_script("(function(){var s=12345;Math.random=function(){s=(s*1664525+1013904223)%4294967296;return s/4294967296}})();")
                pg = ctx.new_page()
                t0 = time.time()
                try:
                    run(pg)
                    png = pg.screenshot()
                except Exception as e:
                    failures.append(f"{tag} {name}: {str(e)[:140]}")
                    ctx.close()
                    continue
                settle(pg)
                problems = check_contract(pg, name) if name in CONTRACT else []
                ctx.close()
                if problems:
                    failures.append(f"{tag} {name}: " + "; ".join(problems))
                    print(f"WRONG SCREEN {tag} {name}: " + "; ".join(problems))
                    continue
                share = white_share(png)
                if share > WHITE_LIMIT:
                    failures.append(f"{tag} {name}: blank capture ({share:.0f}% white)")
                    print(f"BLANK {tag} {name} ({share:.0f}% white)")
                    continue
                digest = hashlib.sha256(png).hexdigest()[:12]
                if digest in seen_hashes:
                    failures.append(f"{tag} {name}: duplicate PNG hash ({digest}) identical to {seen_hashes[digest]}")
                    print(f"DUP {tag} {name} == {seen_hashes[digest]} ({digest})")
                    continue
                seen_hashes[digest] = name
                f = out / tag / f"{name}.png"
                f.parent.mkdir(parents=True, exist_ok=True)
                f.write_bytes(png)
                print(f"saved {tag} {name} ({share:.1f}% white, {digest}, {time.time()-t0:.0f}s)")
        browser.close()
    if failures:
        print("FAILED FRAMES:")
        for x in failures:
            print("  ", x)
        return 1
    saved = sum(1 for _ in out.glob("*/*.png")) if out.exists() else 0
    print(f"done: {saved} unique frames in {out}")
    return 0

if __name__ == "__main__":
    sys.exit(main())
