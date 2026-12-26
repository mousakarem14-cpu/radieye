#!/usr/bin/env python3
"""Local pre-release audit for RadiEye."""
import json, os, re, subprocess, sys, tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
errors = []

def check(cond, msg):
    if not cond:
        errors.append(msg)
    print(f"[{'OK' if cond else 'FAIL'}] {msg}")

# 1. JSON files
with open("data.json", "r", encoding="utf-8") as f:
    data = json.load(f)
check(len(data["ORGANS"]) >= 50, f"ORGANS count: {len(data['ORGANS'])}")
check(len(data["EX"]) == 15, f"EX projections count: {len(data['EX'])}")

muscles = [o for o in data["ORGANS"] if data["SYS"].get(o["id"]) == "Muscular"]
check(all(all(o.get(k) for k in ("layer", "origin", "insertion", "action", "innervation")) for o in muscles),
      f"All {len(muscles)} muscles have layer/origin/insertion/action/innervation")

# 2. Inline DATA parity
with open("index.html", "r", encoding="utf-8") as f:
    html = f.read()
m = re.search(r"const DATA = (\{.*?\});\s*\n", html, re.S)
check(bool(m) and json.loads(m.group(1)) == data, "index.html inline DATA matches data.json")

# 3. JS syntax checks
for fn in ("index.html", "dicom-viewer.html"):
    with open(fn, "r", encoding="utf-8") as f:
        src = f.read()
    for i, (attrs, body) in enumerate(re.findall(r"<script([^>]*)>(.*?)</script>", src, re.S), 1):
        if "src=" in attrs or not body.strip() or 'type="importmap"' in attrs or 'type="application/ld+json"' in attrs:
            continue
        suf = ".mjs" if 'type="module"' in attrs else ".js"
        with tempfile.NamedTemporaryFile("w", suffix=suf, delete=False, encoding="utf-8") as tf:
            tf.write(body); tmp = tf.name
        try:
            r = subprocess.run(["node", "--check", tmp], capture_output=True, text=True)
            check(r.returncode == 0, f"{fn} script #{i} node --check")
        finally:
            os.remove(tmp)

# 4. sw.js CORE files exist
with open("sw.js", "r", encoding="utf-8") as f:
    sw = f.read()
m_core = re.search(r"const CORE = \[(.*?)\];", sw, re.S)
check(bool(m_core), "sw.js CORE array found")
if m_core:
    for path in re.findall(r'"\./([^"]*)"', m_core.group(1)):
        if not path: continue
        check(os.path.exists(path), f"sw.js CORE file exists: {path}")

# 5. Every local script and stylesheet the page links is precached
if m_core:
    for path in re.findall(r'(?:src|href)="(?:\./)?([^"#:]+\.(?:js|css))"', html):
        check(f'"./{path}"' in m_core.group(1), f"linked file is precached: {path}")

# 6. Version consistency (title, README heading, sw.js CACHE)
_m_t = re.search(r"<title>RadiEye v(\d+)", html)
_m_r = re.search(r"^# RadiEye v(\d+)", open("README.md", encoding="utf-8").read(), re.M)
_m_c = re.search(r'CACHE = "radieye-v(\d+)"', sw)
check(bool(_m_t and _m_r and _m_c) and _m_t.group(1) == _m_r.group(1) == _m_c.group(1),
      f"version matches: title={_m_t and _m_t.group(1)}, README={_m_r and _m_r.group(1)}, sw.js={_m_c and _m_c.group(1)}")

# 4b. Baked weights: a partial bake must never reach a deploy.
_weights = "models/v86/weights-v148.json"
if os.path.exists(_weights):
    _wb = os.path.getsize(_weights)
    _wj = None
    try:
        _wj = json.load(open(_weights, encoding="utf-8"))
    except Exception as _e:
        check(False, f"baked weights parse: {_e}")
    if _wj is not None:
        check(_wb >= 4_000_000, f"baked weights size: {_wb:,} bytes (>= 4,000,000)")
        check(len(_wj) >= 62, f"baked weights meshes: {len(_wj)} (>= 62)")
        _empty = [k for k, v in _wj.items() if not isinstance(v, dict) or not v.get("j") or not v.get("w")]
        check(not _empty, f"baked weights every mesh has j and w (empty: {_empty[:5]})")
else:
    print(f"[INFO] {_weights} not present")

# 5. Model sizes reminder
for fn in ("models/anatomy-male.glb", "models/anatomy-female.glb"):
    if os.path.exists(fn):
        mb = os.path.getsize(fn) / (1024 * 1024)
        print(f"[INFO] {fn}: {mb:.2f} MB (run tools/optimize_models.sh if not yet compressed)")


# 6. content/feed.json validity
if os.path.exists("content/feed.json"):
    with open("content/feed.json", "r", encoding="utf-8") as f:
        feed = json.load(f)
    check(isinstance(feed, dict) and isinstance(feed.get("cases", []), list), "content/feed.json valid structure")

# 7. Release readiness warnings (non-fatal)
if "https://YOUR-SITE/" in html:
    print("[WARN] index.html og:url is still placeholder https://YOUR-SITE/ (run tools/set_site_url.py)")
if 'property="og:image" content="./icons/og-image.png"' in html:
    print("[WARN] index.html og:image is relative (use absolute https:// URL via tools/set_site_url.py)")

no_lic = [im["organ"] for im in data.get("IMAGES", [])
          if "cc" not in im.get("source", "").lower() and "public domain" not in im.get("source", "").lower()]
if no_lic:
    print(f"[WARN] {len(no_lic)} images lack explicit CC/Public Domain wording in source: {', '.join(no_lic)}")

yt_n = sum(1 for o in data["ORGANS"] if o.get("yt"))
tg_n = sum(1 for o in data["ORGANS"] if o.get("tg"))
print(f"[INFO] Per-organ lesson links in data.json: yt={yt_n}/50, tg={tg_n}/50")
rad_o = sum(1 for o in data["ORGANS"] if "radiopaedia" in json.dumps(o).lower())
print(f"[INFO] Radiopaedia references: organs={rad_o}/50, cases={sum(1 for c in data.get('CASES', []) if 'radiopaedia' in json.dumps(c).lower())}/{len(data.get('CASES', []))}")


# 8. CASES -> organ ID integrity
organ_id_set = {o["id"] for o in data["ORGANS"]}
linked_cases = [c for c in data.get("CASES", []) if c.get("organ")]
bad_case_organs = [c["title"] for c in linked_cases if c["organ"] not in organ_id_set]
check(not bad_case_organs, f"CASES organ links valid ({len(linked_cases)}/{len(data.get('CASES', []))} linked)")


# 9. Quiz coverage (q + q2)
q1_n = sum(1 for o in data["ORGANS"] if o.get("q"))
q2_n = sum(1 for o in data["ORGANS"] if o.get("q2"))
check(q1_n == len(data["ORGANS"]) and q2_n == len(data["ORGANS"]), f"Organ quizzes complete: q={q1_n}/{len(data['ORGANS'])}, q2={q2_n}/{len(data['ORGANS'])}")


# 10. Pose preset library check
m_pc = re.search(r"const PRESET_CATS = \{(.*?)\};", html, re.S)
if m_pc:
    p_total = sum(len(re.findall(r'"([^"]+)"', grp)) for _, grp in re.findall(r'"([^"]+)":\s*\[(.*?)\]', m_pc.group(1), re.S))
    check(p_total >= 40, f"Pose presets categorized: {p_total}")

sys.exit(1 if errors else 0)
