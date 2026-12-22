/* RadiEye v107: the 3D screen in three modes.
   Explore, Imaging and Practice. Every control keeps working; the mode only decides what is
   shown, and anything not named here belongs to Explore, so no control can be orphaned.
   The last mode is remembered. */
(function () {
  "use strict";
  var KEY = "radieye_vmode";
  var MODES = [
    { id: "explore", label: "Explore", hint: "Rotate, layers, poses" },
    { id: "imaging", label: "Imaging", hint: "X-ray, CT, MRI, DICOM" },
    { id: "practice", label: "Practice", hint: "Quiz, review, progress" }
  ];
  var IMAGING = ["img", "dicom"];
  var PRACTICE = ["sr-review", "q-search-btn", "q-prog-btn", "v-learning-lab", "v-spotter-btn"];

  function modeOf(el) {
    if (el.dataset && el.dataset.tab === "img") return "imaging";
    if (el.id === "v-dicom-dock") return "imaging";
    if (PRACTICE.indexOf(el.id) >= 0) return "practice";
    return "explore";
  }

  function build() {
    var viewer = document.getElementById("viewer");
    var tabs = viewer && viewer.querySelector(".vtabs");
    if (!viewer || !tabs || document.getElementById("v-mode-bar")) return;
    var bar = document.createElement("div");
    bar.id = "v-mode-bar";
    bar.className = "vmodes";
    bar.setAttribute("role", "tablist");
    bar.setAttribute("aria-label", "Viewer mode");
    MODES.forEach(function (m) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "chip vmode"; b.dataset.vmode = m.id;
      b.setAttribute("role", "tab");
      b.innerHTML = "<b>" + m.label + "</b>";
      b.title = m.hint;
      b.addEventListener("click", function () { setMode(m.id); });
      bar.appendChild(b);
    });
    tabs.parentNode.insertBefore(bar, tabs);

    var style = document.createElement("style");
    style.id = "radieye-v107-modes";
    style.textContent =
      ".vmodes{display:flex;gap:6px;padding:8px 12px 0;flex-wrap:wrap}" +
      ".vmodes .vmode{flex:1 1 0;min-width:88px;justify-content:center;font-size:12px;padding:8px 10px}" +
      ".vmodes .vmode[aria-selected=true]{background:rgba(94,234,212,.18);border-color:rgba(94,234,212,.55);color:#eafffb}" +
      ".vmodes .vmode b{font-weight:650;letter-spacing:.01em}" +
      "#re-xray-note{position:absolute;left:10px;bottom:46px;z-index:4;pointer-events:none;max-width:52%;" +
      "background:rgba(8,14,18,.82);border:1px solid rgba(255,196,120,.45);color:#ffd9a3;" +
      "border-radius:9px;padding:4px 7px;font:600 10px/1.35 ui-monospace,monospace}";
    document.head.appendChild(style);

    // the X-ray estimate is stated inside the plate, where it cannot be missed
    var host = document.getElementById("viewer-host");
    if (host && !document.getElementById("re-xray-note")) {
      var note = document.createElement("p");
      note.id = "re-xray-note";
      note.textContent = "Estimated X-ray · not a radiograph";
      host.appendChild(note);
    }

    // the two counts say what they count
    var fc = document.getElementById("f-count");
    if (fc && !document.getElementById("f-count-note")) {
      var p = document.createElement("p");
      p.id = "f-count-note"; p.className = "small"; p.style.margin = "2px 0 8px";
      p.textContent = "An organ is a whole organ (a brain, a kidney); a structure is any named part inside one, so the same body has more structures than organs. An organ counts as explored once you have opened its page.";
      fc.parentNode.insertBefore(p, fc.nextSibling);
    }

    var stored = "explore";
    try { stored = localStorage.getItem(KEY) || "explore"; } catch (_) {}
    if (!MODES.some(function (m) { return m.id === stored; })) stored = "explore";
    setMode(stored);
  }

  function setMode(id) {
    var viewer = document.getElementById("viewer");
    if (!viewer) return;
    try { localStorage.setItem(KEY, id); } catch (_) {}
    viewer.querySelectorAll(".vmodes .vmode").forEach(function (b) {
      b.setAttribute("aria-selected", String(b.dataset.vmode === id));
      b.setAttribute("aria-pressed", String(b.dataset.vmode === id));
    });
    viewer.querySelectorAll(".vtabs .chip").forEach(function (c) {
      if (c.id === "v-panel" || c.id === "lang-toggle") return; // layout controls stay in every mode
      c.style.display = modeOf(c) === id ? "" : "none";
    });
    // if the open panel belongs to a hidden tab, open the mode's own tab
    var open = viewer.querySelector('.vtabs .chip[data-tab][aria-pressed="true"]');
    var wanted = id === "imaging" ? "img" : id === "explore" ? "layers" : null;
    if (wanted && (!open || open.dataset.tab !== wanted || open.style.display === "none")) {
      var target = viewer.querySelector('.vtabs .chip[data-tab="' + wanted + '"]');
      if (target) target.click();
    }
    /* v117: entering Practice used to click "Review due", which opened a random organ and pressed
       "Test yourself" 180 ms later, so leaving the 3D screen dropped the reader into a quiz they did
       not ask for. Practice now opens the tab that holds those buttons and stops there. */
    if (id === "practice" && open && open.style.display === "none") {
      var due = viewer.querySelector("#sr-review");
      var panel = due ? due.closest(".tabpane, .vpanel, [data-panel]") : null;
      var chip = panel && panel.id ? viewer.querySelector('.vtabs .chip[data-tab="' + panel.id.replace(/^tab-/, "") + '"]') : null;
      if (chip && chip.style.display !== "none") chip.click();
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", build);
  else build();
  window.addEventListener("radieye:viewer-ready", build);
})();
