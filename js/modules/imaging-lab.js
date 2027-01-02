/* Imaging Lab: isolated controller for the existing licensed reference-image library. */
(function (root) {
  "use strict";
  function create(deps) {
    var ORGAN_MESH = deps.ORGAN_MESH || {};
    var MOD_ORDER = deps.MOD_ORDER || [];
    var MESH_ORGAN = {};
    Object.keys(ORGAN_MESH).forEach(function (o) {
      (ORGAN_MESH[o] || []).forEach(function (m) { MESH_ORGAN[m] = o; });
    });
    var labOrgan = "", labMod = "", labSrc = "", labContrast = 100, imgLabBound = false;
    function data() { return deps.getData() || {}; }
    function organOf(name) { return (name && MESH_ORGAN[name]) || null; }
    function images() { return data().IMAGES || []; }
    function imgsFor(organ) { return images().filter(function (x) { return x && x.organ === organ && x.src; }); }
    function organName(id) {
      var o = (data().ORGANS || []).filter(function (x) { return x.id === id; })[0];
      return o ? o.en : String(id || "").replace(/_/g, " ");
    }
    function organsWithImages() {
      var seen = [];
      images().forEach(function (x) { if (x && x.organ && x.src && seen.indexOf(x.organ) < 0) seen.push(x.organ); });
      return seen;
    }
    function labChips() {
      return '<div class="labs">' + organsWithImages().map(function (id) {
        return '<button type="button" data-organ="' + deps.esc(id) + '"' + (id === labOrgan ? ' aria-pressed="true"' : "") + ">" + deps.esc(organName(id)) + "</button>";
      }).join("") + "</div>";
    }
    function render() {
      var body = deps.$("dbody"), a = deps.api();
      if (!body || !a) return;
      var sel = a.selected(), names = a.selectedNames ? a.selectedNames() : (sel ? [sel.name] : []), organ = "";
      names.forEach(function (n) { if (!organ && organOf(n)) organ = organOf(n); });
      if (organ) labOrgan = organ;
      var mine = labOrgan ? imgsFor(labOrgan) : [];
      var html = '<p class="dsel">' + (sel ? "Selected on the model: <b>" + deps.esc(sel.label) + "</b>" + (names.length > 1 ? " (" + names.length + " parts)" : "") : "Tap a part on the model. The images stored for that organ come up here.") + "</p>";
      if (!images().length) { body.innerHTML = html + '<p class="dnote">Loading the image library…</p>'; return; }
      if (labOrgan && mine.length) {
        var mods = MOD_ORDER.filter(function (m) { return mine.some(function (x) { return x.modality === m; }); });
        mine.forEach(function (x) { if (mods.indexOf(x.modality) < 0) mods.push(x.modality); });
        if (mods.indexOf(labMod) < 0) labMod = mods[0];
        var pool = mine.filter(function (x) { return x.modality === labMod; });
        var pick = pool.filter(function (x) { return x.src === labSrc; })[0] || pool[0];
        labSrc = pick.src;
        var idx = pool.indexOf(pick) + 1;
        html += '<div class="labtabs" role="tablist">' + mods.map(function (m) {
          var n = mine.filter(function (x) { return x.modality === m; }).length;
          return '<button type="button" role="tab" data-mod="' + deps.esc(m) + '" aria-pressed="' + (m === labMod ? "true" : "false") + '">' + deps.esc(m === "US" ? "Ultrasound" : m) + (n > 1 ? " " + n : "") + "</button>";
        }).join("") + "</div>";
        html += '<div class="labstage"><img alt="' + deps.esc(pick.caption || labMod) + '" src="' + deps.esc(pick.src) + '" style="filter:contrast(' + labContrast + '%)"></div>';
        html += '<div class="drow"><b>' + deps.esc((labMod === "US" ? "Ultrasound" : labMod) + " · " + organName(labOrgan) + (pool.length > 1 ? " · " + idx + " / " + pool.length : "")) + "</b>" +
          (pick.caption ? '<span class="sub">' + deps.esc(pick.caption) + "</span>" : "") +
          '<label class="sub" style="display:flex;align-items:center;gap:8px">Contrast<input type="range" min="60" max="150" step="1" value="' + labContrast + '" data-labcontrast aria-label="Contrast" style="flex:1"></label>' +
          '<button type="button" data-onmodel="' + deps.esc(labOrgan) + '">Show it on the model</button></div>';
        var cred = [pick.author || pick.source || "", pick.licence || ""].filter(Boolean).join(" · ");
        html += '<p class="labcred">' + deps.esc(cred) + (pick.licence_url ? ' · <a href="' + deps.esc(pick.licence_url) + '" target="_blank" rel="noopener">licence</a>' : "") + (pick.page ? ' · <a href="' + deps.esc(pick.page) + '" target="_blank" rel="noopener">source image</a>' : "") + "</p>";
        if (!(ORGAN_MESH[labOrgan] || []).length) html += '<p class="dnote">This organ has no separate mesh on the model, so the images stand on their own here.</p>';
        html += '<p class="dnote">Stored reference images, each under its own licence and shown with its author. They are not generated from the model: the model shows where the organ is, the image shows what it looks like. Teaching reference only.</p><p class="dnote">Other organs with images</p>' + labChips();
      } else if (labOrgan) {
        html += '<p class="dnote">No stored image for <b>' + deps.esc(organName(labOrgan)) + '</b> yet. Nothing is invented to fill the gap.</p><p class="dnote">Pick an organ that has images</p>' + labChips();
      } else html += '<p class="dnote">Pick an organ and its stored images open here.</p>' + labChips();
      body.innerHTML = html;
      body.querySelectorAll("[data-mod]").forEach(function (b) { b.onclick = function () { labMod = b.getAttribute("data-mod"); labSrc = ""; render(); }; });
      body.querySelectorAll("[data-organ]").forEach(function (b) { b.onclick = function () {
        var id = b.getAttribute("data-organ"), meshes = ORGAN_MESH[id] || [];
        labOrgan = id; labMod = ""; labSrc = ""; if (meshes.length && a.selectMany) a.selectMany(meshes); render();
      }; });
      var sl = body.querySelector("[data-labcontrast]");
      if (sl) sl.oninput = function () { labContrast = +sl.value || 100; var im = body.querySelector(".labstage img"); if (im) im.style.filter = "contrast(" + labContrast + "%)"; };
      var om = body.querySelector("[data-onmodel]");
      if (om) om.onclick = function () { var meshes = ORGAN_MESH[om.getAttribute("data-onmodel")] || []; if (meshes.length && a.selectMany) a.selectMany(meshes); };
    }
    function open() {
      var a = deps.api(); if (!a) return;
      labOrgan = ""; labMod = ""; labSrc = "";
      document.body.classList.add("tool"); deps.measureBar();
      if (!open.bound) { open.bound = true; addEventListener("resize", deps.measureBar); }
      var t = deps.$("dtitle"); if (t) t.textContent = "Imaging lab";
      var c = deps.$("dclose"); if (c) c.onclick = deps.close;
      if (!imgLabBound) { imgLabBound = true; a.onSelect(function () {
        if (document.body.classList.contains("tool") && deps.$("dtitle") && deps.$("dtitle").textContent === "Imaging lab") { labMod = ""; labSrc = ""; render(); }
      }); }
      render(); if (innerWidth <= 820) { var rb0 = deps.$("reset"); if (rb0) rb0.click(); }
      deps.loadEx().then(render);
      requestAnimationFrame(function () { if (a && a.reframe) a.reframe(); });
    }
    function warm() { deps.loadEx().then(function () { if (root.RadiEye3D && root.RadiEye3D.repaint) root.RadiEye3D.repaint(); }); }
    root.RadiEyeOrganHelpers = Object.freeze({ images: images, organName: organName });
    return Object.freeze({ open: open, close: deps.close, render: render, forPart: function (n) { return imgsFor(organOf(n)); }, warm: warm, images: images, organName: organName });
  }
  root.RadiEyeImagingLabModule = Object.freeze({ create: create });
})(window);
