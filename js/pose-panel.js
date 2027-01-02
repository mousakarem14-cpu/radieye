/* RadiEye v373 poses-port: the joint stick on the main model.
   The joystick, the sourced limit and the range track, acting on the rig ported into index.html.
   Every number comes from joint-limits.json through the same picker the poses screen uses (jPick:
   the model's sex first, then the adult band that covers 25, then the pooled record); nothing here
   is typed in by hand. A joint with no sourced record draws no track and says so. */
import { makeRig } from "./rig.js";

let rig = null, limits = null, joint = "elbow", axis = 0, value = 0, moving = false;
/* the sex the sourced-limit picker reads; it is the body actually on screen, not the query */
let viewerGender = "male";

  var JAXES = {
    shoulder: [{ key: "sF", pos: "flexion", neg: "extension" }, { key: "sA", pos: "abduction", neg: "adduction" }],
    elbow: [{ key: "el", pos: "flexion", neg: "extension" }],
    forearm: [{ key: "pr", pos: "supination", neg: "pronation" }],
    wrist: [{ key: "wr", pos: "flexion", neg: "extension" }, { key: "wD", pos: "radial_deviation", neg: "ulnar_deviation" }],
    thumb_cmc: [{ key: "F1a", pos: "flexion", neg: "extension" }, { key: "F1s", pos: "abduction", neg: "adduction" }],
    thumb_mcp: [{ key: "F1b", pos: "flexion", neg: "extension" }],
    thumb_ip: [{ key: "F1c", pos: "flexion", neg: "extension" }]
  };
  /* v286: the rest of the body. The joystick list was the hand and arm only; the rig has moved the
     spine, the jaw, the hips, the knees, the ankles and the toes all along, and the pose panel has
     had sliders for them, so these are the same rig keys the sliders write. noSide marks the joints
     the body has one of: the key is used as it is, without a left or right prefix. */
  JAXES.hip = [{ key: "hFlex", pos: "flexion", neg: "extension" }, { key: "hAbd", pos: "abduction", neg: "adduction" }];
  JAXES.knee = [{ key: "Knee", pos: "flexion", neg: "extension_deficit" }];
  JAXES.ankle = [{ key: "Ankle", pos: "dorsiflexion", neg: "plantarflexion" }];
  JAXES.ankle_inversion = [{ key: "AnkleInv", pos: "inversion", neg: "eversion" }];
  JAXES.cervical = [{ key: "nFlex", noSide: true, pos: "flexion", neg: "extension" }];
  JAXES.thoracic = [{ key: "tFlex", noSide: true, pos: "flexion", neg: "extension" }];
  JAXES.lumbar = [{ key: "lFlex", noSide: true, pos: "flexion", neg: "extension" }];
  JAXES.jaw = [{ key: "jawOpen", noSide: true, pos: "opening", neg: null }];
  JAXES.toes = [{ key: "T2a", pos: "flexion", neg: "extension" }];
  [2, 3, 4, 5].forEach(function (n) {
    JAXES["mcp" + n] = [{ key: "F" + n + "a", pos: "flexion", neg: "extension" }];
    JAXES["pip" + n] = [{ key: "F" + n + "b", pos: "flexion", neg: "extension" }];
    JAXES["dip" + n] = [{ key: "F" + n + "c", pos: "flexion", neg: "extension" }];
  });
  var JSIDE = "r";

  function jPick(mv, sex) {
    if (!mv || !mv.records || !mv.records.length) return null;
    var adult = /adult|20-44|20-40|18|45-69|9-19|all/i;
    /* v337: the body is a young adult model and the app collects no age from the reader, so the band is
       matched against that stated age instead of falling through to whichever record came first. A record
       whose band contains the age wins; the bar prints the band it is showing either way, so a reader of a
       different age is never handed a number without being told which band it came from. */
    var MODEL_AGE = 25;
    var covers = function (band) {
      var m = /^(\d+)\s*-\s*(\d+)$/.exec(String(band || "").trim());
      if (m) return MODEL_AGE >= +m[1] && MODEL_AGE <= +m[2];
      var o = /^(\d+)\+$/.exec(String(band || "").trim());
      return !!(o && MODEL_AGE >= +o[1]);
    };
    var rank = function (r) {
      var s = 0;
      if (r.sex === sex) s += 40; else if (r.sex === "all") s += 20;
      if (/adult/i.test(r.age_band || "")) s += 12;
      if (/^(20-44|20-40)$/.test(r.age_band || "")) s += 8;
      if (adult.test(r.age_band || "")) s += 2;
      if (covers(r.age_band)) s += 30;
      if (r.side === "left") s += 1;
      return s;
    };
    var best = mv.records.slice().sort(function (a, b) { return rank(b) - rank(a) || (b.n || 0) - (a.n || 0); })[0];
    /* v306: a record written for one sex is not a value for the other. Before this, a female body with no
       female record silently showed the male number as if it were hers, which is a wrong medical figure
       presented as sourced. "all" records still serve both. */
    if (best && sex && best.sex && best.sex !== "all" && best.sex !== sex) return null;
    return best;
  }

  function jMovement(rec, name) {
    if (!rec) return null;
    return rec.movements.filter(function (m) { return m.movement === name; })[0] || null;
  }

  function jLimitFor(id, name) {
    var rec = null;
    if (jData) rec = jData.joints.filter(function (j) { return j.id === id; })[0] || null;
    if (!rec) return { state: "none", why: "no record for this joint" };
    var mv = jMovement(rec, name);
    if (!mv) return { state: "none", why: "no record for this movement" };
    var r = jPick(mv, viewerGender);
    if (!r) return { state: "none", why: "no " + (viewerGender === "female" ? "female" : "male") + " value in the source", sexGap: true };
    /* v303: a movement measured in millimetres is a sourced value, but it is not a degree limit the rig
       or the joystick can use. It is reported as its own state so the number is shown with its source
       and nothing feeds millimetres into a rotation. */
    if (mv.unit === "mm") return { state: "info", value: r.value, record: r, mv: mv, unit: "mm" };
    if (mv.arc) return { state: "arc", value: r.value, record: r, mv: mv };
    return { state: "ok", value: r.value, record: r, mv: mv };
  }

  function jLimit(name) {
    var rec = jJointRec();
    var mv = jMovement(rec, name);
    if (!mv) return { state: "none", why: "no record for this movement" };
    var r = jPick(mv, viewerGender);
    if (!r) return { state: "none", why: "no " + (viewerGender === "female" ? "female" : "male") + " value in the source", sexGap: true };
    if (mv.unit === "mm") return { state: "info", value: r.value, record: r, mv: mv, unit: "mm", why: "measured in millimetres" };
    if (mv.arc) return { state: "arc", value: r.value, record: r, mv: mv, why: "total arc, both directions" };
    return { state: "ok", value: r.value, record: r, mv: mv };
  }

  function jSourceLine(lim) {
    if (!lim || lim.state === "none") return "";
    var src = (jData.sources || {})[lim.record.source] || {};
    return src.attribution || src.title || lim.record.source;
  }

  function jKey(axis) {
    if (!axis) return null;
    /* a joint the body has one of carries its own key, with no side prefix */
    if (axis.noSide) return axis.key;
    var side = axis.key.charAt(0) === "F" ? JSIDE : JSIDE;
    if (/^F/.test(axis.key)) return side + axis.key;
    var map = { sF: "sFlex", sA: "sAbd", sR: "sRot", el: "Elbow", pr: "Pron", wr: "Wrist", wD: "WristDev" };
    return side + (map[axis.key] || axis.key);
  }

  function jJointRec() { return limits && limits.joints ? limits.joints.filter(function (j) { return j.id === joint; })[0] || null : null; }

/* ---------- the data ---------- */
function jointRec() { return limits && limits.joints ? limits.joints.filter((j) => j.id === joint)[0] || null : null; }
function axes() { return JAXES[joint] || []; }
function axisNow() { const a = axes(); return a[Math.min(axis, Math.max(0, a.length - 1))] || null; }
function sexNow() { return (window.RADIEYE_SEX === "female") ? "female" : "male"; }
function keyNow() { const a = axisNow(); return a ? jKey(a) : null; }
function limitNow() { const a = axisNow(); return a ? jLimit(a.pos) : { state: "none" }; }

/* ---------- the panel ---------- */
const CSS = `
#pose-stick{position:fixed;left:0;right:0;bottom:0;z-index:62;display:grid;grid-template-columns:minmax(0,1fr) 88px;
 grid-template-areas:"name pad" "track pad" "read pad";align-items:center;column-gap:10px;row-gap:4px;margin:0;
 padding:10px 12px calc(8px + env(safe-area-inset-bottom,0px));border-radius:16px 16px 0 0;background:#0b1016;
 box-shadow:0 -10px 30px rgba(0,0,0,.45);color:#eaf3f6;font:inherit}
#pose-stick[hidden]{display:none}
#pose-stick #psname{grid-area:name;background:none;border:0;color:#eaf3f6;font:inherit;font-weight:650;font-size:12.5px;
 text-align:start;padding:2px 0;cursor:pointer}
#pose-stick #psname span{display:block;font-size:11px;color:#9fb6c2;margin-top:2px;font-weight:400}
#pose-stick #pstrack{grid-area:track;position:relative;height:6px;border-radius:99px;background:rgba(127,201,220,.18)}
#pose-stick #pstrack i{position:absolute;top:-3px;width:2px;height:12px;background:#ffb37a;border-radius:1px}
#pose-stick #pstrack b{position:absolute;top:-4px;width:10px;height:14px;margin-left:-5px;border-radius:6px;background:#7fc9dc}
#pose-stick #psread{grid-area:read;font-size:11.5px;line-height:1.3;color:#9fb6c2}
#pose-stick #psread b{color:#eaf3f6;font-weight:650}
#pose-stick #pspad{grid-area:pad;position:relative;width:88px;height:88px;justify-self:end;border-radius:12px;
 border:1px solid rgba(127,201,220,.25);background:radial-gradient(circle at 50% 50%,rgba(127,201,220,.10),rgba(127,201,220,.02));
 touch-action:none;cursor:grab}
#pose-stick #pspad i{position:absolute;background:rgba(127,201,220,.28)}
#pose-stick #pskx{left:8px;right:8px;top:50%;height:1px}
#pose-stick #psky{top:8px;bottom:8px;left:50%;width:1px}
#pose-stick #psknob{position:absolute;left:50%;top:50%;width:22px;height:22px;margin:-12px 0 0 -12px;border-radius:50%;
 background:#7fc9dc;box-shadow:0 0 0 4px rgba(127,201,220,.18)}
/* the joint picker is a sheet, not a wall: capped so the model stays on screen above it while a
   joint is chosen, and it scrolls inside that cap. Measured on a 390x844 phone the old 56vh list
   opened 415px tall and left the body hidden behind it. */
#pose-stick #pslist{position:fixed;left:0;right:0;bottom:118px;z-index:61;max-height:34dvh;overflow:auto;
 display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:2px;padding:10px 12px;
 background:rgba(9,16,22,.93);backdrop-filter:blur(6px);
 border-top:1px solid rgba(127,201,220,.28);box-shadow:0 -14px 34px rgba(0,0,0,.45);
 overscroll-behavior:contain;-webkit-overflow-scrolling:touch}
#pose-stick #pslist[hidden]{display:none}
#pose-stick #pslist button{text-align:start;background:none;border:0;color:#cfe3ea;font:inherit;font-size:11.5px;padding:6px;border-radius:8px;cursor:pointer}
#pose-stick #pslist button[aria-selected="true"]{background:rgba(127,201,220,.16);color:#fff}
`;

let el = null;
function build() {
  if (el) return el;
  const st = document.createElement("style"); st.id = "pose-stick-css"; st.textContent = CSS; document.head.appendChild(st);
  const w = document.createElement("div");
  w.id = "pose-stick"; w.hidden = true;
  w.innerHTML = '<button type="button" id="psname"></button>' +
    '<div id="pspad" role="application" aria-label="Joint joystick"><i id="pskx"></i><i id="psky"></i><b id="psknob"></b></div>' +
    '<div id="pstrack"><i></i><b></b></div>' +
    '<div id="psread"></div>' +
    '<div id="pslist" hidden></div>';
  document.body.appendChild(w);
  el = w;
  w.querySelector("#psname").onclick = () => { const l = w.querySelector("#pslist"); l.hidden = !l.hidden; };
  w.querySelector("#pslist").onclick = (e) => {
    const b = e.target.closest("button[data-j]"); if (!b) return;
    joint = b.getAttribute("data-j"); axis = 0; value = 0;
    w.querySelector("#pslist").hidden = true; apply(0, 0); paint();
  };
  const pad = w.querySelector("#pspad");
  let drag = false;
  const at = (ev) => {
    const r = pad.getBoundingClientRect();
    const x = Math.max(-1, Math.min(1, ((ev.touches ? ev.touches[0].clientX : ev.clientX) - (r.left + r.width / 2)) / (r.width / 2)));
    const y = Math.max(-1, Math.min(1, ((ev.touches ? ev.touches[0].clientY : ev.clientY) - (r.top + r.height / 2)) / (r.height / 2)));
    return { x, y };
  };
  const move = (ev) => {
    if (!drag) return;
    ev.preventDefault();
    const p = at(ev);
    /* the vertical drag drives the movement; a horizontal drag on a joint with two movements switches
       to the second one, which is how the poses screen has always behaved */
    if (axes().length > 1 && Math.abs(p.x) > Math.abs(p.y)) axis = 1; else if (Math.abs(p.y) >= Math.abs(p.x)) axis = 0;
    const lim = limitNow();
    const span = (lim.state === "none" || !lim.value) ? 90 : Math.max(10, lim.value);
    const v = -p.y * span;
    apply(v, p.y);
  };
  pad.addEventListener("pointerdown", (e) => { drag = true; pad.setPointerCapture(e.pointerId); move(e); });
  pad.addEventListener("pointermove", move);
  pad.addEventListener("pointerup", () => { drag = false; });
  pad.addEventListener("pointercancel", () => { drag = false; });
  return w;
}

function apply(deg, py) {
  if (!rig) return;
  const k = keyNow(); if (!k) return;
  value = Math.round(deg);
  rig.set(k, value);
  if (window.RADIEYE_SCENE_PUB) try { window.RADIEYE_SCENE_PUB({ pose: { joint: joint, key: k, deg: value } }, "model"); } catch (e) {}
  paint(py);
}

function paint(py) {
  if (!el) return;
  const rec = jointRec(), a = axisNow(), lim = limitNow();
  const name = el.querySelector("#psname");
  const label = rec ? rec.name : joint;
  /* the readout is a sentence, so in Arabic each measured run is isolated and the words come from the
     shared labels, or "145°" and the label beside it interleave into nonsense */
  const T = (en) => (window.RADIEYE_AR_LABEL ? window.RADIEYE_AR_LABEL(en) : en);
  const iso = (t) => ((window.RADIEYE_CONFIG && window.RADIEYE_CONFIG.arabicUI) ? "\u2066" + t + "\u2069" : t);
  name.innerHTML = '<b>' + label + '</b><span>' + (a ? T((value >= 0 ? a.pos : a.neg || a.pos).replace(/_/g, " ")) : T("no movement")) + ' · ' + T("change joint") + '</span>';
  const read = el.querySelector("#psread");
  const limTxt = lim.state === "none"
    ? T("no sourced range")
    : T("sourced limit") + " " + iso(lim.value + (lim.unit === "mm" ? " mm" : "°")) + " · " + T(sexNow() === "female" ? "female" : "male") + (lim.record && lim.record.age_band ? ", " + T("age band") + " " + iso(lim.record.age_band) : "");
  read.innerHTML = '<b>' + iso(value + "°") + '</b> · ' + limTxt;
  const track = el.querySelector("#pstrack"), mark = track.querySelector("i"), dot = track.querySelector("b");
  if (lim.state === "none" || !lim.value) {
    track.style.visibility = "hidden";
  } else {
    track.style.visibility = "visible";
    const span = Math.max(10, lim.value) * 1.15;
    const p = Math.max(0, Math.min(1, (value + span * 0.15) / span));
    const pm = Math.max(0, Math.min(1, (lim.value + span * 0.15) / span));
    mark.style.left = (pm * 100) + "%";
    dot.style.left = (p * 100) + "%";
  }
  const knob = el.querySelector("#psknob");
  const span = (lim.state === "none" || !lim.value) ? 90 : Math.max(10, lim.value);
  const y = Math.max(-1, Math.min(1, -value / span)) * 32;
  knob.style.transform = "translateY(" + y + "px)";
}

function listJoints() {
  const box = el.querySelector("#pslist");
  if (box.children.length) return;
  box.innerHTML = Object.keys(JAXES).map((k) => {
    const r = limits && limits.joints ? limits.joints.filter((j) => j.id === k)[0] : null;
    return '<button type="button" data-j="' + k + '"' + (k === joint ? ' aria-selected="true"' : "") + '>' + (r ? r.name : k) + '</button>';
  }).join("");
}

export async function open() {
  viewerGender = (window.RADIEYE_SEX === "female") ? "female" : "male";
  build();
  el.hidden = false;
  if (!limits) {
    try { limits = await (await fetch("./joint-limits.json", { cache: "force-cache" })).json(); } catch (e) { limits = null; }
  }
  if (!rig) {
    const A = window.RadiEye3D;
    if (!A || !A.rig) return false;
    rig = await A.rig();
  }
  listJoints();
  paint();
  return true;
}

export function close() { if (el) el.hidden = true; }
export function isOpen() { return !!(el && !el.hidden); }
export function setJoint(k) { if (JAXES[k]) { joint = k; axis = 0; value = 0; apply(0, 0); } }
export function set(k, deg) { if (rig) rig.set(k, +deg || 0); }
