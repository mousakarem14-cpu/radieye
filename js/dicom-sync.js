/* RadiEye DICOM-to-3D Sync Bridge (v379 Pro)
   Broadcasts anonymized slice ratio/plane/index over BroadcastChannel
   so separate tabs (e.g. pro-lab.html) can visualize the active anatomical cut plane.
   Never transmits patient names, IDs, or pixel data. */
(function (root) {
  "use strict";

  var CHANNEL_NAME = "radieye-dicom-sync";
  var bc = null;
  try {
    if (typeof BroadcastChannel === "function") bc = new BroadcastChannel(CHANNEL_NAME);
  } catch (_e) { bc = null; }

  function emitSlice() {
    if (!bc || !root.document) return;
    var range = root.document.getElementById("sl-range");
    if (!range) return;
    var max = parseInt(range.max, 10) || 0;
    var val = parseInt(range.value, 10) || 0;
    var ratio = max > 0 ? val / max : 0.5;
    var planeEl = root.document.querySelector('[data-plane][aria-pressed="true"], .plane.on, button.on[data-plane]');
    var plane = (planeEl && planeEl.getAttribute("data-plane")) || "axial";
    var payload = {
      type: "radieye:dicom-slice",
      plane: String(plane).toLowerCase(),
      slice: val + 1,
      total: max + 1,
      ratio: Math.max(0, Math.min(1, ratio)),
      ts: Date.now()
    };
    try { bc.postMessage(payload); } catch (_e) {}
  }

  function bind() {
    if (!root.document) return;
    var range = root.document.getElementById("sl-range");
    if (range) {
      range.addEventListener("input", emitSlice);
      range.addEventListener("change", emitSlice);
    }
    root.document.addEventListener("wheel", function () {
      setTimeout(emitSlice, 30);
    }, { passive: true });
    root.document.addEventListener("click", function (ev) {
      if (ev.target && ev.target.closest && ev.target.closest("[data-plane], #cine-btn")) {
        setTimeout(emitSlice, 50);
      }
    });
    // Also attach a clean badge linking to Pro Lab receiver
    if (!root.document.getElementById("re-sync-link")) {
      var hud = root.document.querySelector(".hud-b") || root.document.body;
      var a = root.document.createElement("a");
      a.id = "re-sync-link";
      a.href = "./pro-lab.html#re=" + btoa(JSON.stringify({ v: 1, tab: "sync" })).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
      a.target = "_blank";
      a.rel = "noopener";
      a.textContent = "3D Sync View ↗";
      a.style.cssText = "margin-inline-start:10px;color:#22D3EE;text-decoration:none;font-weight:600;border:1px solid rgba(34,211,238,0.4);padding:2px 8px;border-radius:999px;font-size:11px;display:inline-block;";
      hud.appendChild(a);
    }
  }

  if (root.document && root.document.readyState === "loading") {
    root.document.addEventListener("DOMContentLoaded", bind);
  } else if (root.document) {
    bind();
  }
})(typeof window !== "undefined" ? window : this);
