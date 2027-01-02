/* RadiEye 3D Imaging module.
   Owns its UI state and event bindings; controls the existing shared RadiEye3D viewer.
   It deliberately does not create or load another model. */
(function (window, document) {
  "use strict";

  var MODS = (window.RadiEyeToolConfig && window.RadiEyeToolConfig.MODS) || [];
  var imgBound = false;
  var imgSlice = false;
  var imgDepth = 50;
  var resizeBound = false;

  function $(id) { return document.getElementById(id); }
  function api() { return window.RadiEye3D || null; }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function measureBar() {
    var bar = $("sheet");
    if (!bar) return;
    var h = Math.round(bar.getBoundingClientRect().height);
    if (h > 0) document.documentElement.style.setProperty("--sheet-h", h + "px");
  }
  function close() {
    document.body.classList.remove("tool");
    var readout = $("read");
    if (readout) readout.textContent = "";
    var viewer = api();
    if (viewer && viewer.reframe) viewer.reframe();
  }

  function render() {
    var body = $("dbody"), viewer = api();
    if (!body || !viewer) return;
    var selected = viewer.selected();
    var current = viewer.modality ? viewer.modality() : "xray";
    var state = viewer.slice ? viewer.slice() : { on: false, depth: 0.5 };
    imgSlice = !!state.on;
    var html = '<p class="dsel">' + (selected
      ? "Selected on the model: <b>" + esc(selected.label) + "</b>"
      : "Nothing selected: the field covers the whole body. Tap a part to narrow it.") + "</p>";
    html += '<div class="dlist">';
    MODS.forEach(function (modality) {
      html += '<div class="drow"><b>' + esc(modality[1]) + '</b><span class="sub">' + esc(modality[2]) + "</span>" +
        '<button type="button" data-mod="' + esc(modality[0]) + '"' +
        (current === modality[0] && !imgSlice ? ' aria-pressed="true"' : "") + ">" +
        (current === modality[0] && !imgSlice ? "Showing" : "Show " + esc(modality[1])) + "</button></div>";
    });
    html += "</div>";
    html += '<div class="drow"><b>Cut a plane through it</b>' +
      '<span class="sub">' + (imgSlice
        ? "The model is cut at the depth below and the near half is taken away, so you look into the body. Rotate or zoom and the cut follows your view."
        : "Take a section through the part instead of a projection: a plane at the depth you choose.") + "</span>" +
      (imgSlice ? '<label class="sub" style="display:flex;align-items:center;gap:8px">Depth<input type="range" min="0" max="100" step="1" value="' +
        Math.round((state.depth || 0.5) * 100) + '" data-depth aria-label="Cut depth" style="flex:1"></label>' : "") +
      '<button type="button" data-slice="' + (imgSlice ? "off" : "on") + '">' +
      (imgSlice ? "Stop the cut" : "Cut a plane") + "</button></div>";
    html += '<p class="dnote">' + (imgSlice
      ? "What you see in a cut is the model's surface where the plane passes through it: the shape of the organs and bones at that depth, which is what a section shows. It is not a CT or MRI image: the model holds no voxel data, so there is no grey tissue texture inside the cut."
      : "The field is drawn where the selected part is, so the modality is applied to that part and not to a second body. These three are weighted renderings of the model's surface that read like each modality; they are not voxel slices. Cut a plane through the part for a real section.") + "</p>";
    body.innerHTML = html;

    body.querySelectorAll("[data-mod]").forEach(function (button) {
      button.onclick = function () {
        var key = button.getAttribute("data-mod");
        var modality = MODS.filter(function (item) { return item[0] === key; })[0];
        if (viewer.sliceOn && imgSlice) viewer.sliceOn(false);
        viewer.setModality(key);
        var readout = $("read");
        if (readout) readout.textContent = (modality ? modality[1] : key) + " · collimated";
        render();
      };
    });
    var sliceButton = body.querySelector("[data-slice]");
    if (sliceButton) sliceButton.onclick = function () {
      var enabled = sliceButton.getAttribute("data-slice") === "on";
      if (viewer.sliceOn) viewer.sliceOn(enabled);
      var readout = $("read");
      if (readout) readout.textContent = enabled ? "Section · cut plane" : "";
      render();
      if (enabled && viewer.sliceDepth) viewer.sliceDepth((imgDepth || 50) / 100);
    };
    var depth = body.querySelector("[data-depth]");
    if (depth) depth.oninput = function () {
      imgDepth = +depth.value || 50;
      if (viewer.sliceDepth) viewer.sliceDepth(imgDepth / 100);
    };
  }

  function open() {
    var viewer = api();
    if (!viewer) return false;
    document.body.classList.add("tool");
    measureBar();
    if (!resizeBound) {
      resizeBound = true;
      window.addEventListener("resize", measureBar);
    }
    var title = $("dtitle");
    if (title) title.textContent = "3D imaging";
    var closeButton = $("dclose");
    if (closeButton) closeButton.onclick = close;
    if (!imgBound && viewer.onSelect) {
      imgBound = true;
      viewer.onSelect(function () {
        var currentTitle = $("dtitle");
        if (document.body.classList.contains("tool") && currentTitle && currentTitle.textContent === "3D imaging") render();
      });
    }
    render();
    window.requestAnimationFrame(function () {
      var currentViewer = api();
      if (currentViewer && currentViewer.reframe) currentViewer.reframe();
    });
    return true;
  }

  window.RadiEyeImagingModule = Object.freeze({ open: open, close: close, render: render });
})(window, document);
