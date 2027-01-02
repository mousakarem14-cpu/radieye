/* RadiEye shared 3D anatomy layers and dissection module.
   Both panels control the same existing RadiEye3D layer state and never create a model. */
(function (window, document) {
  "use strict";

  var config = window.RadiEyeToolConfig || {};
  var LAYERS = config.LAYERS || [];
  var DISSECT = config.DISSECT || [];
  var disStep = -1;
  var listenersBound = false;
  var resizeBound = false;
  var localLayerWrite = false;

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
  function isPanel(title) {
    var node = $("dtitle");
    return document.body.classList.contains("tool") && node && node.textContent === title;
  }
  function bindListeners(viewer) {
    if (listenersBound) return;
    listenersBound = true;
    if (viewer.onSelect) viewer.onSelect(function () {
      if (isPanel("3D layers")) renderLayers();
      else if (isPanel("Dissection")) renderDissect();
    });
    if (viewer.onLayers) viewer.onLayers(function () {
      /* setOpacity/onlyLayer notify synchronously. Do not replace a range input
         while the student is dragging it; the panel's own handler updates its label. */
      if (localLayerWrite) return;
      if (isPanel("3D layers")) renderLayers();
      else if (isPanel("Dissection")) renderDissect();
    });
  }
  function close() {
    document.body.classList.remove("tool");
    var readout = $("read");
    if (readout) readout.textContent = "";
    var viewer = api();
    if (viewer && viewer.reframe) viewer.reframe();
  }
  function finishOpen(viewer, title, renderer) {
    document.body.classList.add("tool");
    measureBar();
    if (!resizeBound) {
      resizeBound = true;
      window.addEventListener("resize", measureBar);
    }
    var heading = $("dtitle");
    if (heading) heading.textContent = title;
    var closeButton = $("dclose");
    if (closeButton) closeButton.onclick = close;
    bindListeners(viewer);
    renderer();
    window.requestAnimationFrame(function () {
      var current = api();
      if (current && current.reframe) current.reframe();
    });
    return true;
  }

  function renderLayers() {
    var body = $("dbody"), viewer = api();
    if (!body || !viewer || !viewer.layers || !viewer.parts) return;
    var state = viewer.layers(), selected = viewer.selected();
    var html = '<p class="dsel">' + (selected
      ? 'Selected on the model: <b>' + esc(selected.label) + '</b>'
      : "Tap a part on the model and it shows up here with its own layer.") + "</p>";
    html += '<div class="dlist">';
    LAYERS.forEach(function (layer) {
      var key = layer[0], name = layer[1], value = state[key] || 0, percent = Math.round(value * 100);
      html += '<div class="lrow" data-layer="' + esc(key) + '">' +
        '<div class="lhead"><b>' + esc(name) + ' <span class="sub">' + (value > 0 ? percent + "%" : "off") + '</span></b>' +
        '<span class="lacts"><button type="button" data-only="' + esc(key) + '">Only</button>' +
        '<button type="button" data-tog="' + esc(key) + '">' + (value > 0 ? "Hide" : "Show") + "</button></span></div>" +
        '<input type="range" min="0" max="100" step="5" value="' + percent + '" aria-label="' + esc(name) + ' opacity"></div>';
    });
    html += "</div>";
    var system = selected ? selected.sys : (LAYERS.filter(function (layer) { return (state[layer[0]] || 0) > 0; })[0] || LAYERS[2] || [""])[0];
    var parts = viewer.parts().filter(function (part) { return part.sys === system; }).slice(0, 120);
    if (parts.length) {
      html += '<p class="dnote">' + parts.length + " parts in the " + esc(system) +
        ' layer. Tap one to put it on the model.</p><div class="plist">' +
        parts.map(function (part) {
          return '<button type="button" data-part="' + esc(part.name) + '"' +
            (selected && part.name === selected.name ? ' aria-pressed="true"' : "") + ">" + esc(part.label) + "</button>";
        }).join("") + "</div>";
    }
    html += '<p class="dnote">The layers are the model\'s own five. This panel and the bar at the bottom of the screen are one state: change it in either place and the other follows.</p>';
    body.innerHTML = html;
    body.querySelectorAll("[data-only]").forEach(function (button) {
      button.onclick = function () {
        localLayerWrite = true;
        try { viewer.onlyLayer(button.getAttribute("data-only")); } finally { localLayerWrite = false; }
        renderLayers();
      };
    });
    body.querySelectorAll("[data-tog]").forEach(function (button) {
      button.onclick = function () {
        var key = button.getAttribute("data-tog"), on = (viewer.layers()[key] || 0) > 0;
        localLayerWrite = true;
        try { viewer.setOpacity(key, on ? 0 : (key === "skin" ? 0.1 : 1)); } finally { localLayerWrite = false; }
        renderLayers();
      };
    });
    body.querySelectorAll("input[type=range]").forEach(function (range) {
      range.oninput = function () {
        var key = range.closest(".lrow").getAttribute("data-layer");
        localLayerWrite = true;
        try { viewer.setOpacity(key, (+range.value) / 100); } finally { localLayerWrite = false; }
        var label = range.closest(".lrow").querySelector(".sub");
        if (label) label.textContent = +range.value > 0 ? range.value + "%" : "off";
      };
      range.onchange = renderLayers;
    });
    body.querySelectorAll("[data-part]").forEach(function (button) {
      button.onclick = function () { viewer.select(button.getAttribute("data-part")); renderLayers(); };
    });
  }

  function applyStep(index) {
    var viewer = api(), step = DISSECT[index];
    if (!viewer || !viewer.setOpacity || !step) return;
    var weights = step[1];
    Object.keys(weights).forEach(function (key) {
      var value = weights[key];
      localLayerWrite = true;
      try {
        if (key === "skin") viewer.setOpacity("skin", value > 0 ? 0.1 : 0);
        else viewer.setOpacity(key, value);
      } finally { localLayerWrite = false; }
    });
    disStep = index;
    renderDissect();
  }
  function renderDissect() {
    var body = $("dbody"), viewer = api();
    if (!body || !viewer) return;
    var selected = viewer.selected(), state = viewer.layers ? viewer.layers() : {};
    var html = '<p class="dsel">' + (selected
      ? 'Selected on the model: <b>' + esc(selected.label) + '</b>'
      : "Tap a part to dissect around it; the steps work on the whole body otherwise.") + "</p>";
    html += '<p class="dnote">Superficial to deep. Each step sets which layers stay on; the model stays whole and turns as you drive it.</p>';
    html += '<div class="dlist">' + DISSECT.map(function (step, index) {
      var active = disStep === index;
      return '<div class="drow"><b>' + (index + 1) + ". " + esc(step[0]) + "</b>" +
        '<span class="sub">' + Object.keys(step[1]).filter(function (key) { return step[1][key] > 0; }).map(esc).join(", ") + "</span>" +
        '<button type="button" data-step="' + index + '"' + (active ? ' aria-pressed="true"' : "") + ">" +
        (active ? "Showing" : "Go to this depth") + "</button></div>";
    }).join("") + "</div>";
    html += '<div class="drow"><b>Layers</b>' + LAYERS.map(function (layer) {
      var value = Math.round((state[layer[0]] || 0) * 100);
      return '<label class="sub" style="display:flex;align-items:center;gap:8px">' + esc(layer[1]) +
        '<input type="range" data-lay="' + esc(layer[0]) + '" min="0" max="100" step="5" value="' + value +
        '" style="flex:1" aria-label="' + esc(layer[1]) + ' opacity"></label>';
    }).join("") + '<button type="button" id="dxreset">Show everything again</button></div>';
    body.innerHTML = html;
    body.querySelectorAll("[data-step]").forEach(function (button) {
      button.onclick = function () { applyStep(+button.getAttribute("data-step")); };
    });
    body.querySelectorAll("[data-lay]").forEach(function (range) {
      range.oninput = function () {
        var key = range.getAttribute("data-lay"), value = (+range.value || 0) / 100;
        localLayerWrite = true;
        try { viewer.setOpacity(key, key === "skin" && value > 0 ? Math.max(0.1, value) : value); }
        finally { localLayerWrite = false; }
        disStep = -1;
      };
    });
    var reset = $("dxreset");
    if (reset) reset.onclick = function () { applyStep(DISSECT.length - 1); };
  }

  function openLayers() {
    var viewer = api();
    if (!viewer) return false;
    return finishOpen(viewer, "3D layers", renderLayers);
  }
  function openDissect() {
    var viewer = api();
    if (!viewer) return false;
    return finishOpen(viewer, "Dissection", renderDissect);
  }

  window.RadiEyeAnatomyLayersModule = Object.freeze({
    openLayers: openLayers,
    openDissect: openDissect,
    close: close,
    renderLayers: renderLayers,
    renderDissect: renderDissect
  });
})(window, document);
