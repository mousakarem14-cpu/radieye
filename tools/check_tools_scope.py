#!/usr/bin/env python3
"""Static scope & regression guard for js/tools.js, index.html, share-state.js, and quiz."""
import re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
src = (ROOT / "js/tools.js").read_text(encoding="utf-8")
idx = (ROOT / "index.html").read_text(encoding="utf-8")
app = (ROOT / "app.html").read_text(encoding="utf-8")
ss  = (ROOT / "js/share-state.js").read_text(encoding="utf-8")
qz  = (ROOT / "js/modules/learning-quiz.js").read_text(encoding="utf-8")
pro = (ROOT / "pro-lab.html").read_text(encoding="utf-8")
rig = (ROOT / "js/rig.js").read_text(encoding="utf-8")

# Strict check: REG must appear inside a var declaration, NOT merely inside a catch fallback.
reg_var_declared = bool(re.search(r"\bvar\b[^;\n]*\bREG\s*=\s*\{\}", src))

# Strict TDZ check: `let ... sig=""` must appear strictly BEFORE `function applyQ(` in index.html
sig_decl_pos = idx.find('let sv=0,st=0,from=0,k=1,sig="";')
applyq_pos = idx.find("function applyQ(")
sig_before_applyq = sig_decl_pos != -1 and applyq_pos != -1 and sig_decl_pos < applyq_pos

must_have = [
    ("REG declared via var in bootstrap", reg_var_declared),
    ("images bound from module/helper", "var images = imagingLabModule.images" in src),
    ("organName bound from module/helper", "var organName = imagingLabModule.organName" in src),
    ("topics bound from module/helper", "var topics = topicsArticlesModule.getTopics" in src),
    ("reviewBadge bound from module/helper", "var reviewBadge = topicsArticlesModule.reviewBadge" in src),
    ("no bare TOPIC_REGION[tid]", "labSelect(TOPIC_REGION[tid]" not in src),
    ("rig.js has no dead uncompressed .json fetch fallback", "fetch(WEIGHTS_FILE(bakeGender)," not in rig),
    ("index.html statically links ./pro-lab.html", 'href="./pro-lab.html"' in idx),
    ("app.html statically links ./pro-lab.html", 'href="./pro-lab.html"' in app),
    ("index.html declares sig before applyQ (no TDZ)", sig_before_applyq),
    ("index.html has no floating #re-pro-static-link", "re-pro-static-link" not in idx),
    ("share-state.js does not mount #re-pro-dock", "re-pro-dock" not in ss),
    ("RadiEyePoseOpen closes open tool drawer & organ card", "document.body.classList.contains(\"tool\")" in idx and "RadiEyePoseOpen" in idx),
    ("open_ routes poses to RadiEyePoseOpen", 'if(k==="poses"&&typeof window.RadiEyePoseOpen==="function")' in idx),
    ("learning-quiz.js has no bare '>Choose</button>'", ">Choose</button>" not in qz),
    ("index.html declares favicon", 'rel="icon"' in idx),
    ("pro-lab.html declares favicon", 'rel="icon"' in pro),
]

failed = [name for name, ok in must_have if not ok]
for name, ok in must_have:
    print(("[OK] " if ok else "[FAIL] ") + name)
if failed:
    print(f"Scope guard failed: {len(failed)} issue(s)")
    sys.exit(1)
print(f"Tools scope guard: {len(must_have)}/{len(must_have)} checks passed")
