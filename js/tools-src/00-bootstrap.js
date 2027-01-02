/* RadiEye v232: tools over the one model.
   A tool is a panel that drives the single viewer in index.html through window.RadiEye3D:
   it reads the student's selection, camera and layers, and changes them in place.
   Nothing here loads a model of its own.
   First tool ported: Imaging positions. The other tools keep the legacy route until they are ported. */
(function () {
  // Mesh-to-organ lookup for every section of this bundle. It was defined only inside the imaging-lab
  // module, so the bundle threw "organOf is not defined" when it loaded. Built from the shared tool config.
  var ORGAN_MESH = (window.RadiEyeToolConfig && window.RadiEyeToolConfig.ORGAN_MESH) || {};
  var MESH_ORGAN = {};
  Object.keys(ORGAN_MESH).forEach(function (o) { (ORGAN_MESH[o] || []).forEach(function (m) { MESH_ORGAN[m] = o; }); });
  function organOf(name) { return (name && MESH_ORGAN[name]) || null; }
  "use strict";
  var EX = null, DATA = null, REG = {}, loading = null, showAll = false, bound = false;

  /* The projection's own view: azimuth in degrees from the front, elevation in degrees.
     AP and PA differ in beam direction and patient position, not in the view of the body,
     so both are frontal here and the difference is written out on the card. */
  var VIEW = window.RadiEyeToolConfig.VIEW;
  /* Which projections belong to a region. Keys are the data.json EX keys. */
  var REGION = window.RadiEyeToolConfig.REGION;
  /* What each projection frames. These are the model's own mesh names (checked against
     RadiEye3D.parts()), a list where a region is more than one mesh: a chest is both rib cages,
     an elbow is the humerus and the forearm, an ankle is the foot and the lower leg.
     The first name also leads the collimation band (the film follows one mesh), so each list
     starts with the mesh that represents the region itself. pad widens the frame slightly. */
  var FRAME = window.RadiEyeToolConfig.FRAME;
  /* Part name (the model's own mesh name) to the regions it can be imaged in. */
  var PARTS = window.RadiEyeToolConfig.PARTS;

  function $(id) { return document.getElementById(id); }
  function api() { return window.RadiEye3D || null; }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function loadEx() {
    if (EX) return Promise.resolve(EX);
    if (loading) return loading;
    loading = fetch("./data.public.json", { cache: "force-cache" })
      .then(function (r) { return r.json(); })
      .then(function (d) { DATA = d || {}; EX = (d && d.EX) || {}; REG = (d && d.REG) || {}; return EX; })
      .catch(function () { DATA = {}; EX = {}; REG = {}; return EX; });
    return loading;
  }

  function regionsFor(name) {
    if (!name) return [];
    var out = [];
    PARTS.forEach(function (p) {
      if (p[0].test(name)) p[1].forEach(function (r) { if (out.indexOf(r) < 0) out.push(r); });
    });
    return out;
  }
  function projsFor(name) {
    var out = [];
    regionsFor(name).forEach(function (r) {
      (REGION[r] || []).forEach(function (k) { if (out.indexOf(k) < 0) out.push(k); });
    });
    return out;
  }

  function row(k, p) {
    var specs = (p.specs || []).map(function (s) {
      return "<i>" + esc(s[0]) + "</i><span>" + esc(s[1]) + "</span>";
    }).join("");
    return '<div class="drow" data-proj="' + esc(k) + '">' +
      "<b>" + esc(p.title) + "</b>" +
      '<span class="sub">' + esc(p.summary_en || "") + "</span>" +
      '<div class="kv">' + specs + "</div>" +
      '<span class="sub">Criteria: ' + esc(p.criteria_en || "") + "</span>" +
      '<button type="button" data-apply="' + esc(k) + '">Apply to the model</button>' +
      "</div>";
  }

  function render() {
    var body = $("dbody"), a = api();
    if (!body || !a) return;
    var sel = a.selected();
    var keys = sel ? projsFor(sel.name) : [];
    var all = Object.keys(EX || {});
    var list = (showAll || !keys.length) ? all : keys;
    var head = '<p class="dsel">' + (sel
      ? "Selected on the model: <b>" + esc(sel.label) + "</b>"
      : "Tap a part on the model. The projections for that part come first.") + "</p>";
    if (keys.length) head += '<p class="dnote">' + keys.length + " projection" + (keys.length > 1 ? "s" : "") + " for this part.</p>";
    if (!all.length) {
      body.innerHTML = head + '<p class="dnote">Loading the projection list…</p>';
      return;
    }
    var rows = list.map(function (k) { return EX && EX[k] ? row(k, EX[k]) : ""; }).join("");
    var toggle = '<button type="button" id="dshowall" aria-pressed="' + (showAll ? "true" : "false") + '">' +
      (showAll ? "Only this part" : "Show all 15 projections") + "</button>";
    body.innerHTML = head + '<div class="dlist">' + rows + "</div>" + toggle +
      '<p class="dnote">The model turns to the projection\'s view and shows an X-ray collimated to the part you selected. It cannot show patient positioning, so the position, CR and criteria are written out here. Teaching reference only, not for clinical use.</p>';
    body.querySelectorAll("[data-apply]").forEach(function (b) {
      b.onclick = function () { apply(b.getAttribute("data-apply")); };
    });
    var t = $("dshowall");
    if (t) t.onclick = function () { showAll = !showAll; render(); };
  }

  function apply(k) {
    var a = api(), v = VIEW[k] || [0, 0], p = EX && EX[k];
    if (!a) return;
    /* v368: a projection frames its own region. This passed null, so project() fell back to whatever
       was selected - and with nothing selected it framed the default camera, which put "PA WRIST" over
       a picture of the pelvis and left five others on an empty frame. A projection means a projection,
       so the region is passed every time, whatever the reader has selected. */
    var f = FRAME[k] || {}, have = [];
    try { have = (a.parts() || []).map(function (x) { return x.name; }); } catch (e) { have = []; }
    var names = (f.names || []).filter(function (n) { return have.indexOf(n) >= 0; });
    a.project(v[0], v[1], names.length ? names : null, k, f.pad || 0);
    var r = $("read");
    if (r && p) r.textContent = p.title + " · collimated";
    render();
  }

  /* the drawer sits above the layer bar, not under it: its height is measured, not guessed */
  function measureBar() {
    var bar = $("sheet");
    if (!bar) return;
    var h = Math.round(bar.getBoundingClientRect().height);
    if (h > 0) document.documentElement.style.setProperty("--sheet-h", h + "px");
  }
  function open() {
    var a = api();
    if (!a) return;
    showAll = false;
    measureBar();
    if (!open.bound) { open.bound = true; addEventListener("resize", measureBar); }
    document.body.classList.add("tool");
    var t = $("dtitle");
    if (t) t.textContent = "Imaging positions";
    var c = $("dclose");
    if (c) c.onclick = close;
    if (!bound) { bound = true; a.onSelect(function () { render(); }); }
    render();
    loadEx().then(render);
    requestAnimationFrame(function () { if (a && a.reframe) a.reframe(); });
  }
  function close() {
    document.body.classList.remove("tool");
    var r = $("read");
    if (r) r.textContent = "";
    var a = api();
    if (a && a.reframe) a.reframe();
  }

