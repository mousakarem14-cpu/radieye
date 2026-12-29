/* RadiEye tracks: one shared core, a track per field. A track decides which tools show and which
   content it uses. Track text is product copy only; clinical content for each track needs its own
   reviewer before release (see the review field). */
(function () {
  var KEY = "radieye_track";
  var TRACKS = {
    all: {
      name: "Explore all", blurb: "Every tool and section. A good first look.", review: null,
      tools: ["articles","cases","dicom","imaging","lab","ladders","layers","physio","poses","positioning","progress","topics"],
      content: ["ORGANS","EX","PHYS_JOINTS","CASES","ERR_CASES","TOPICS","IMAGES","ladders","radiation"]
    },
    medical: {
      name: "Medical students", blurb: "Systems, organs, pathology and clinical cases.", review: "Clinical educator: to be assigned",
      tools: ["articles","cases","imaging","ladders","lab","layers","poses","progress","topics"],
      content: ["ORGANS","CASES","ERR_CASES","TOPICS","IMAGES","ladders"]
    },
    radiography: {
      name: "Radiography", blurb: "Positioning, technique, image quality and radiation protection.", review: "Radiographer: to be assigned",
      tools: ["articles","dicom","imaging","ladders","lab","positioning","progress"],
      content: ["EX","IMAGES","ladders","radiation"]
    },
    radiology: {
      name: "Radiology", blurb: "Image reading, modality physics and DICOM practice.", review: "Radiologist: to be assigned",
      tools: ["articles","cases","dicom","imaging","ladders","lab","progress","topics"],
      content: ["CASES","IMAGES","ladders","TOPICS","radiation"]
    },
    physio: {
      name: "Physiotherapy", blurb: "Joint ranges, movement, body regions and safety.", review: "Physiotherapist: to be assigned",
      tools: ["articles","layers","lab","physio","poses","progress","topics"],
      content: ["PHYS_JOINTS","ORGANS"]
    }
  };
  function saved() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function store(id) { try { localStorage.setItem(KEY, id); } catch (e) {} }
  function current() { var s = saved(); return TRACKS[s] ? s : "all"; }
  function label() {
    var b = document.getElementById("trackbtn");
    if (!b) return;
    var tr = window.__radieyeT || function (s) { return s; };
    var ar = document.documentElement.lang === "ar";
    var name = ar ? tr(TRACKS[current()].name) : TRACKS[current()].name;
    /* a phone has no room for the prefix: the chip shows the track name alone, and
       the full label comes back from 460 up */
    var narrow = window.matchMedia && matchMedia("(max-width:459px)").matches;
    if (ar) b.textContent = narrow ? name : tr("Track") + ": " + name;
    else b.textContent = narrow ? name : "Track: " + name;
  }
  window.__radieyeRelabel = label;
  try {
    matchMedia("(max-width:459px)").addEventListener("change", function () { label(); });
  } catch (e) { addEventListener("resize", function () { label(); }); }
  function apply(id) {
    var key = TRACKS[id] ? id : "all";
    var show = {};
    TRACKS[key].tools.forEach(function (k) { show[k] = true; });
    document.documentElement.setAttribute("data-track", key);
    document.querySelectorAll("[data-tool]").forEach(function (el) {
      var on = !!show[el.getAttribute("data-tool")];
      el.hidden = !on;
      if (on) el.removeAttribute("aria-hidden"); else el.setAttribute("aria-hidden", "true");
    });
    label();
  }
  function close(panel) { if (panel && panel.parentNode) panel.parentNode.removeChild(panel); label(); }
  function picker() {
    if (document.getElementById("track-pick")) return;
    var wrap = document.createElement("div");
    wrap.id = "track-pick"; wrap.className = "tp-wrap";
    wrap.setAttribute("role", "dialog"); wrap.setAttribute("aria-modal", "true"); wrap.setAttribute("aria-labelledby", "tp-title");
    var cards = Object.keys(TRACKS).map(function (id) {
      var t = TRACKS[id];
      return '<button type="button" class="tp-card" data-track-id="' + id + '"><b>' + t.name + '</b><span>' + t.blurb + '</span>' +
             (t.review ? '<em>Content review: ' + t.review.split(":")[0] + ' pending</em>' : '') + '</button>';
    }).join("");
    wrap.innerHTML = '<div class="tp-panel"><p class="tp-eyebrow">Welcome</p><h2 id="tp-title" class="tp-title">Choose your track</h2>' +
      '<p class="tp-sub">You can change this later from the Track button. Each track shows the tools and content for that field. Escape closes this without choosing.</p>' +
      '<div class="tp-grid">' + cards + '</div></div>';
    wrap.addEventListener("click", function (e) {
      var b = e.target.closest && e.target.closest("[data-track-id]");
      if (!b) return;
      var id = b.getAttribute("data-track-id");
      store(id); apply(id); close(wrap);
    });
    /* v253: the dialog listens on the document, because Escape goes to whatever has focus and
       the dialog itself often does not */
    var onEsc = function (e) { if (e.key === "Escape") { close(wrap); document.removeEventListener("keydown", onEsc, true); } };
    document.addEventListener("keydown", onEsc, true);
    document.body.appendChild(wrap);
    var first = wrap.querySelector(".tp-card"); if (first) first.focus();
  }
  function chip() {
    var hr = document.getElementById("hright");
    if (!hr || document.getElementById("trackbtn")) return;
    var b = document.createElement("button");
    b.id = "trackbtn"; b.type = "button"; b.className = "tp-chip";
    b.setAttribute("aria-haspopup", "dialog");
    b.addEventListener("click", function () { picker(); });
    hr.insertBefore(b, hr.firstChild);
    label();
  }
  window.RadiEyeTracks = {
    list: TRACKS,
    current: current,
    allows: function (key) { var id = current(); return id === "all" || TRACKS[id].tools.indexOf(key) !== -1; },
    set: function (id) { if (TRACKS[id]) { store(id); apply(id); } },
    choose: picker
  };
  function start() {
    var id = saved();
    apply(TRACKS[id] ? id : "all");
    chip();
    if (TRACKS[id] || !document.querySelector("[data-tool]") || location.hash) return;
    // Offer the choice once the main screen is shown (body.h), so it never sits over the welcome screen.
    var body = document.body;
    function maybe() { if (!document.getElementById("track-pick") && body.classList.contains("h")) picker(); }
    if (body.classList.contains("h")) { maybe(); return; }
    var mo = new MutationObserver(function () { if (body.classList.contains("h")) { mo.disconnect(); maybe(); } });
    mo.observe(body, { attributes: true, attributeFilter: ["class"] });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
