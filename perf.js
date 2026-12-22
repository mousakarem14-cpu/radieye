/* RadiEye performance overlay, opt-in only: index.html?perf=1
   Shows live frame rate, the worst frame gap since load, heap, quality tier and device facts.
   It never takes a tap: the panel is pointer-events:none. */
(function () {
  "use strict";
  /* v110: the overlay is opt-in. This is the second gate, inside the file itself: whatever loaded
     it, and whatever a previous ?perf=1 visit left behind, nothing is shown without the flag. */
  if (!/[?&]perf=1\b/.test(location.search)) {
    var stale = document.getElementById("radieye-perf");
    if (stale) stale.remove();
    return;
  }
  if (document.getElementById("radieye-perf")) return;
  var el = document.createElement("div");
  el.id = "radieye-perf";
  el.setAttribute("aria-hidden", "true");
  el.style.cssText = [
    "position:fixed", "left:6px", "bottom:6px", "z-index:2147483646",
    "pointer-events:none", "background:rgba(4,10,14,.86)", "color:#8ff",
    "font:600 10px/1.4 ui-monospace,SFMono-Regular,Menlo,monospace",
    "padding:4px 6px", "border-radius:6px", "border:1px solid rgba(120,255,255,.28)",
    "max-width:min(92vw,300px)", "white-space:pre-wrap", "text-shadow:0 1px 0 #000"
  ].join(";");
  document.documentElement.appendChild(el);

  var frames = 0, winStart = performance.now(), worstSinceLoad = 0, lastFrame = performance.now(), worstWindow = 0;
  function loop(t) {
    var gap = t - lastFrame;
    lastFrame = t;
    frames++;
    if (gap > worstWindow) worstWindow = Math.round(gap);
    if (gap > worstSinceLoad) worstSinceLoad = Math.round(gap);
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);

  var gl = null, renderer = "unknown";
  try {
    var c = document.createElement("canvas");
    gl = c.getContext("webgl2") || c.getContext("webgl") || c.getContext("experimental-webgl");
    if (gl) {
      var ext = gl.getExtension("WEBGL_debug_renderer_info");
      renderer = ext ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)) : String(gl.getParameter(gl.RENDERER));
      var lose = gl.getExtension("WEBGL_lose_context");
      if (lose) lose.loseContext();
    }
  } catch (e) { renderer = "unavailable"; }

  function tier() {
    try { if (window.RADIEYE_QUALITY) return window.RADIEYE_QUALITY.get() + "/" + window.RADIEYE_QUALITY.effective(); } catch (e) {}
    return "—";
  }
  function heap() {
    var m = performance.memory;
    if (!m || !m.usedJSHeapSize) return "—";
    return Math.round(m.usedJSHeapSize / 1048576) + "MB";
  }
  function screenName() {
    var a = document.querySelector(".layer.active");
    return a ? (a.id || a.dataset.layer || "?") : "?";
  }

  setInterval(function () {
    var now = performance.now();
    var fps = Math.round((frames / ((now - winStart) / 1000)) * 10) / 10;
    frames = 0; winStart = now;
    var dm = navigator.deviceMemory || "?";
    var hc = navigator.hardwareConcurrency || "?";
    el.textContent =
      "fps " + fps + " · worst gap 5s " + worstWindow + "ms\n" +
      "worst since load " + worstSinceLoad + "ms · " + screenName() + "\n" +
      "heap " + heap() + " · quality " + tier() + "\n" +
      "cores " + hc + " · mem " + dm + "GB · dpr " + (window.devicePixelRatio || 1) + "\n" +
      "gpu " + renderer.slice(0, 46);
    worstWindow = 0;
  }, 500);
})();
