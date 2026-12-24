/* RadiEye shared state (v189, behind the shared-state flag).
 *
 * One record of what every section is looking at: the selected structure, the organ it
 * belongs to, the pose, the projection, the open layer and the body. A section publishes
 * what it changed; every other section follows. Nothing here touches the DOM, so the same
 * store can be read from the 3D screen, the organ sheet, a section list or a test.
 *
 * Off by default. index.html loads this file only when ?share=1 (or radieye.shared=1 in
 * localStorage), so the default screen is unchanged when the flag is not set.
 *
 * Fields:
 *   structure  a structure key from js/tables.js, e.g. "heart" or "kidney_l"
 *   organ      an organ id from DATA.ORGANS, e.g. "heart" or "kidney"
 *   pose       the joint angles object the app keeps in POSE
 *   projection a projection key from PROJECTIONS, e.g. "pa" or "lumbarap"
 *   layer      a layer name: Skin, Skeleton, Muscles, Organs, Vessels, Nerves
 *   gender     "male" or "female"
 *   orient     "stand", "supine", "lateral" ...
 *
 * Sources, used to stop a section from answering its own change:
 *   "model"    the 3D screen changed it
 *   "organ"    the organ sheet changed it
 *   "section"  a section list changed it
 *   "seed"     the value the app already had when the store was created
 */
(function () {
  "use strict";
  var FIELDS = ["structure", "organ", "pose", "projection", "layer", "gender", "orient"];
  var state = { structure: null, organ: null, pose: null, projection: null, layer: null, gender: null, orient: null };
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
    FIELDS.forEach(function (f) { o[f] = state[f]; });
    o.seq = seq;
    return o;
  }

  /* set(patch, source) returns the field names that actually changed. */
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
    var event = { state: get(), changed: changed, source: source || "unknown" };
    subs.slice().forEach(function (fn) {
      try { fn(event); } catch (e) { console.warn("RadiEye shared state: a subscriber threw.", e); }
    });
    return changed;
  }

  function on(fn) {
    if (typeof fn !== "function") return function () {};
    subs.push(fn);
    return function () { var i = subs.indexOf(fn); if (i >= 0) subs.splice(i, 1); };
  }

  /* One line a person can read, used by the status line and by the release check. */
  function describe() {
    var bits = [];
    if (state.organ) bits.push("organ " + state.organ);
    else if (state.structure) bits.push("structure " + state.structure);
    if (state.projection) bits.push("projection " + state.projection);
    if (state.layer) bits.push("layer " + state.layer);
    if (state.orient) bits.push(state.orient);
    return bits.length ? bits.join(" · ") : "nothing selected";
  }

  window.RadiEyeShared = { get: get, set: set, on: on, describe: describe, fields: FIELDS.slice() };
})();

export var shared = window.RadiEyeShared;
