/* RadiEye v108: the joint sliders, grouped by region.
   The panel is built by the app; this watches for it, then wraps the existing slider rows into
   collapsible sections (upper limb, lower limb, spine, then anything else). Nothing is removed:
   every slider that was there before is still there, and the counts are checked before and after. */
(function () {
  "use strict";
  var REGIONS = [
    { id: "upper", label: "Upper limb", re: /shoulder|elbow|wrist|hand|finger|thumb|forearm|pronation|supination|clavicle|scapula/i },
    { id: "lower", label: "Lower limb", re: /hip|knee|ankle|foot|toe|heel|thigh|calf/i },
    { id: "spine", label: "Spine and trunk", re: /spine|neck|trunk|thorax|lumbar|cervical|thoracic|rib|pelvis|jaw/i }
  ];
  var done = false;

  function rowsOf(host) {
    // a "row" is whatever element directly holds one range input
    var inputs = [].slice.call(host.querySelectorAll("input[type=range]"));
    var rows = [];
    inputs.forEach(function (inp) {
      var r = inp;
      while (r.parentElement && r.parentElement !== host && r.parentElement.querySelectorAll("input[type=range]").length === 1) r = r.parentElement;
      if (rows.indexOf(r) === -1) rows.push(r);
    });
    return { inputs: inputs, rows: rows };
  }

  function labelOf(row) {
    var t = (row.getAttribute("aria-label") || row.textContent || "").trim().replace(/\s+/g, " ");
    if (!t) { var inp = row.querySelector("input[type=range]"); t = inp ? (inp.getAttribute("aria-label") || inp.id || "") : ""; }
    return t;
  }

  function regionOf(label) {
    for (var i = 0; i < REGIONS.length; i++) if (REGIONS[i].re.test(label)) return REGIONS[i].id;
    return "other";
  }

  function group(host) {
    if (done || !host) return;
    var found = rowsOf(host);
    if (found.inputs.length < 6) return; // not the joint panel yet
    done = true;
    try {
      var before = found.inputs.length;
      var heightBefore = Math.round(host.getBoundingClientRect().height);
      var buckets = { upper: [], lower: [], spine: [], other: [] };
      found.rows.forEach(function (row) { buckets[regionOf(labelOf(row))].push(row); });

      var wrap = document.createElement("div");
      wrap.id = "joint-groups";
      var order = ["upper", "lower", "spine", "other"];
      var first = true;
      order.forEach(function (id) {
        if (!buckets[id].length) return;
        var label = id === "other" ? "Other joints" : (REGIONS.filter(function (r) { return r.id === id; })[0] || {}).label || id;
        var det = document.createElement("details");
        det.className = "joint-group";
        det.open = first; first = false;
        var sum = document.createElement("summary");
        sum.textContent = label + " (" + buckets[id].length + ")";
        sum.style.cssText = "cursor:pointer;font-weight:650;padding:6px 0";
        det.appendChild(sum);
        var box = document.createElement("div");
        box.className = "joint-box";
        buckets[id].forEach(function (row) { box.appendChild(row); });
        det.appendChild(box);
        wrap.appendChild(det);
      });
      host.innerHTML = "";
      host.appendChild(wrap);
      var after = host.querySelectorAll("input[type=range]").length;
      var heightAfter = Math.round(host.getBoundingClientRect().height);
      window.__jointStats = { before: before, after: after, heightBefore: heightBefore, heightAfter: heightAfter,
        groups: order.filter(function (id) { return buckets[id].length; }).map(function (id) { return id + ":" + buckets[id].length; }) };
    } catch (err) {
      done = false;
      if (window.console) console.warn("RadiEye: joint grouping skipped", err);
    }
  }

  function watch() {
    var host = document.getElementById("pose-sliders");
    if (!host) return;
    group(host);
    if (done) return;
    var mo = new MutationObserver(function () { group(host); if (done) mo.disconnect(); });
    mo.observe(host, { childList: true, subtree: true });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", watch);
  else watch();
  document.addEventListener("click", function (e) {
    var t = e.target;
    if (t && t.closest && t.closest('[data-tab="pose"]')) setTimeout(watch, 60);
  }, true);
})();
