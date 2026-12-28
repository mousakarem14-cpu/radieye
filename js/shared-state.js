/* RadiEye scene state (v243).
 *
 * One record of what the working screen is looking at. Every tool reads it and every tool
 * writes to it, so the model, the organ sheet, imaging, the section cut and a projection
 * cannot disagree about what the student has in hand.
 *
 * Fields:
 *   structure   the part selected on the model, a mesh name such as "heart" or "kidney_l"
 *   organ       the organ that part belongs to, from data.json, e.g. "kidney"
 *   layers      the five layers and the opacity each one is set to
 *   view        the imaging weighting in use: "xray", "ct" or "mri"
 *   camera      where the student is looking from: azimuth and elevation in degrees, distance
 *   pose        the joint angles of the body, when a pose is set; null on the bare model
 *   cut         the section: { on: true|false, level: 0..1 }
 *   projection  the projection key last applied, e.g. "pa"; null until one is applied
 *
 * Two more fields are kept because the full app (app.html) already reads them:
 *   gender      "male" or "female"
 *   orient      "stand", "supine", "lateral" ...
 *
 * Sources, so a section never answers its own change:
 *   "model"    the 3D screen changed it
 *   "organ"    the organ sheet changed it
 *   "section"  a section list changed it
 *   "tool"     a tool panel changed it
 *   "seed"     the value the screen already had when the store was created
 *
 * Nothing here touches the DOM. The same record can be read from the 3D screen, a tool
 * panel, the iframe route or a test.
 */
(function () {
  "use strict";
  var FIELDS = ["structure", "organ", "layers", "view", "camera", "pose", "cut", "projection", "gender", "orient"];
  var state = {
    structure: null, organ: null, layers: null, view: null, camera: null,
    pose: null, cut: null, projection: null, gender: null, orient: null
  };
  var subs = [];
  var seq = 0;

  function same(a, b) {
    if (a === b) return true;
    if (!a || !b || typeof a !== "object" || typeof b !== "object") return false;
    var ka = Object.keys(a), kb = Object.keys(b);
    if (ka.length !== kb.length) return false;
    for (var i = 0; i < ka.length; i++) { if (a[ka[i]] !== b[ka[i]]) return false; }
    return true;
  }

  function get() {
    var o = {};
    FIELDS.forEach(function (f) {
      var v = state[f];
      o[f] = (v && typeof v === "object") ? JSON.parse(JSON.stringify(v)) : v;
    });
    return o;
  }

  function set(patch, source) {
    if (!patch) return [];
    var changed = [];
    FIELDS.forEach(function (f) {
      if (!(f in patch)) return;
      if (same(state[f], patch[f])) return;
      state[f] = patch[f];
      changed.push(f);
    });
    if (!changed.length) return [];
    seq++;
    var event = { state: get(), changed: changed, source: source || "unknown", seq: seq };
    subs.slice().forEach(function (fn) {
      try { fn(event); } catch (e) { console.warn("RadiEye scene state: a subscriber threw.", e); }
    });
    return changed;
  }

  function on(fn) {
    if (typeof fn !== "function") return function () {};
    subs.push(fn);
    return function () { var i = subs.indexOf(fn); if (i >= 0) subs.splice(i, 1); };
  }

  /* One line a person can read, used by a test and by the release check. */
  function describe() {
    var bits = [];
    if (state.organ) bits.push("organ " + state.organ);
    else if (state.structure) bits.push("structure " + state.structure);
    else bits.push("nothing selected");
    if (state.view) bits.push("view " + state.view);
    if (state.projection) bits.push("projection " + state.projection);
    if (state.cut && state.cut.on) bits.push("section " + Math.round((state.cut.level || 0) * 100) + "%");
    if (state.layers) {
      var on = Object.keys(state.layers).filter(function (k) { return state.layers[k] > 0; });
      bits.push("layers " + (on.length ? on.join("+") : "none"));
    }
    if (state.camera) bits.push("from " + Math.round(state.camera.az) + "°/" + Math.round(state.camera.el) + "°");
    if (state.pose) bits.push("posed");
    return bits.join(" · ");
  }

  window.RadiEyeShared = { get: get, set: set, on: on, describe: describe, fields: FIELDS.slice() };
})();

export var shared = window.RadiEyeShared;
