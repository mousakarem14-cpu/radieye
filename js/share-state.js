/* RadiEye Shareable State (v379 Pro)
   Zero-server URL hash encoding/decoding (#re=...) for 3D pose, sex, organ,
   layer visibility, slice ratio, and optional educator note.
   Never stores personal data or patient identifiers. */
(function (root) {
  "use strict";

  var HASH_KEY = "re";

  function toBase64Url(str) {
    var bytes = new TextEncoder().encode(str);
    var bin = "";
    for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }

  function fromBase64Url(b64) {
    var norm = String(b64 || "").replace(/-/g, "+").replace(/_/g, "/");
    while (norm.length % 4) norm += "=";
    var bin = atob(norm);
    var bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }

  function sanitizeState(raw) {
    if (!raw || typeof raw !== "object") return {};
    var out = { v: 1 };
    if (raw.sex === "male" || raw.sex === "female") out.sex = raw.sex;
    if (typeof raw.organ === "string" && raw.organ.length <= 64) {
      out.organ = raw.organ.replace(/[^a-zA-Z0-9_\-]/g, "");
    }
    if (typeof raw.layer === "string" && raw.layer.length <= 32) {
      out.layer = raw.layer.replace(/[^a-zA-Z0-9_\-,]/g, "");
    }
    if (typeof raw.mod === "string" && ["xr", "ct", "mr", "us"].indexOf(raw.mod) >= 0) {
      out.mod = raw.mod;
    }
    if (typeof raw.slice === "number" && isFinite(raw.slice)) {
      out.slice = Math.max(0, Math.min(100, Math.round(raw.slice)));
    }
    if (raw.pose && typeof raw.pose === "object") {
      var pose = {};
      var allowed = ["rotY", "flex", "abd", "tilt", "sid", "kvp", "mas"];
      allowed.forEach(function (k) {
        if (typeof raw.pose[k] === "number" && isFinite(raw.pose[k])) {
          pose[k] = Math.round(raw.pose[k] * 10) / 10;
        }
      });
      if (Object.keys(pose).length) out.pose = pose;
    }
    if (typeof raw.note === "string" && raw.note.trim()) {
      out.note = raw.note.trim().slice(0, 220);
    }
    if (typeof raw.tab === "string" && raw.tab.length <= 24) {
      out.tab = raw.tab.replace(/[^a-zA-Z0-9_\-]/g, "");
    }
    return out;
  }

  function encode(state) {
    var clean = sanitizeState(state);
    return toBase64Url(JSON.stringify(clean));
  }

  function decode(token) {
    if (!token || token.length > 4096) return null;
    try {
      var obj = JSON.parse(fromBase64Url(token));
      return sanitizeState(obj);
    } catch (_e) {
      return null;
    }
  }

  function readFromHash(hashStr) {
    var h = String(hashStr != null ? hashStr : (root.location ? root.location.hash : ""));
    if (!h) return null;
    h = h.replace(/^#/, "");
    var parts = h.split("&");
    for (var i = 0; i < parts.length; i++) {
      var kv = parts[i].split("=");
      if (kv[0] === HASH_KEY && kv[1]) return decode(decodeURIComponent(kv[1]));
    }
    return null;
  }

  function buildUrl(state, targetPage) {
    var encoded = encode(state);
    var base = "";
    if (root.location) {
      var url = new URL(targetPage || root.location.href, root.location.href);
      url.hash = HASH_KEY + "=" + encoded;
      base = url.toString();
    } else {
      base = (targetPage || "./pro-lab.html") + "#" + HASH_KEY + "=" + encoded;
    }
    return base;
  }



  // Live DICOM-to-3D HUD pill on index.html via BroadcastChannel (anonymized ratio only)
  function mountDicomSyncHud() {
    if (!root.document || typeof BroadcastChannel !== "function") return;
    if (root.location && /pro-lab\.html$/i.test(root.location.pathname)) return;
    var bc = null;
    try { bc = new BroadcastChannel("radieye-dicom-sync"); } catch (_e) { return; }
    var pill = null;
    function regionOf(pct) {
      if (pct < 16) return "Head/Brain";
      if (pct < 26) return "Neck";
      if (pct < 44) return "Thorax";
      if (pct < 60) return "Abdomen";
      if (pct < 72) return "Pelvis";
      return "Lower Limb";
    }
    bc.addEventListener("message", function (ev) {
      var d = ev.data;
      if (!d || d.type !== "radieye:dicom-slice" || typeof d.ratio !== "number") return;
      if (!pill) {
        pill = root.document.createElement("div");
        pill.id = "re-dicom-hud";
        pill.style.cssText = "position:fixed;top:14px;left:50%;transform:translateX(-50%);z-index:9991;background:rgba(15,23,36,0.9);border:1px solid rgba(34,211,238,0.5);color:#67E8F9;padding:6px 14px;border-radius:999px;font-size:12px;font-weight:600;backdrop-filter:blur(8px);box-shadow:0 8px 24px rgba(0,0,0,0.45);pointer-events:none;white-space:nowrap;";
        root.document.body.appendChild(pill);
      }
      var pct = Math.max(0, Math.min(100, Math.round(d.ratio * 100)));
      var driven = false;
      try {
        if (root.RadiEye3D && typeof root.RadiEye3D.sliceOn === "function" && typeof root.RadiEye3D.sliceDepth === "function") {
          root.RadiEye3D.sliceOn(true);
          root.RadiEye3D.sliceDepth(Math.max(0, Math.min(1, d.ratio)));
          driven = true;
        }
      } catch (_e) {}
      pill.textContent = "DICOM Sync" + (driven ? " [3D Plane Live]" : "") + " · " + String(d.plane || "axial").toUpperCase() + " " + d.slice + "/" + d.total + " · " + pct + "% (" + regionOf(pct) + ")";
    });
  }
  if (root.document && root.document.readyState === "loading") {
    root.document.addEventListener("DOMContentLoaded", mountDicomSyncHud);
  } else if (root.document) {
    mountDicomSyncHud();
  }


  // v389: Surface study streak, FPS overlay (?perf=1), Dental 28-teeth layer, and legacy ?share= bridge
  function trackStreak() {
    try {
      var KEY = "radieye_streak_days_v1";
      var today = new Date().toISOString().slice(0, 10);
      var raw = JSON.parse(root.localStorage.getItem(KEY) || "{}");
      if (raw.last !== today) {
        var y = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
        raw.count = raw.last === y ? (parseInt(raw.count, 10) || 1) + 1 : 1;
        raw.last = today;
        root.localStorage.setItem(KEY, JSON.stringify(raw));
      }
      return parseInt(raw.count, 10) || 1;
    } catch (_e) { return 0; }
  }

  function handleLegacyShareParam() {
    try {
      if (!root.location) return;
      var sp = new URLSearchParams(root.location.search);
      var legacy = sp.get("share");
      if (legacy && !root.location.hash) {
        root.location.replace("./pro-lab.html#re=" + encodeURIComponent(encode({ note: "Legacy share: " + legacy.slice(0, 120) })));
      }
    } catch (_e) {}
  }


  // v394: floating floating dock removed so it never covers "Enter the body" or the pose joystick.
  // Keep silent streak tracking & legacy share redirect without mounting floating UI.
  function initQuiet() {
    handleLegacyShareParam();
    try { trackStreak(); } catch (_e) {}
  }
  if (root.document && root.document.readyState === "loading") {
    root.document.addEventListener("DOMContentLoaded", initQuiet);
  } else if (root.document) {
    initQuiet();
  }

  root.RadiEyeShareState = {
    encode: encode,
    decode: decode,
    readFromHash: readFromHash,
    buildUrl: buildUrl,
    sanitizeState: sanitizeState
  };
})(typeof window !== "undefined" ? window : this);
