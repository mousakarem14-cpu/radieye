// RadiEye central state store (Phase 3a foundation)
// Provides a single reactive interface while keeping legacy window.__* hooks working for tests.
const listeners = new Map();
const state = {
  curOrgan: null,
  modelReady: false,
  drawMode: null,
  layerCounts: null,
  poseQueued: false,
  rigMs: null,
  weightStats: null,
  beamLast: null,
  fitInfo: null,
};

const WINDOW_BRIDGE = {
  curOrgan: "RADIEYE_CUR_ORGAN",
  modelReady: "__modelReady",
  drawMode: "__drawMode",
  layerCounts: "__layerCounts",
  poseQueued: "__poseQueued",
  rigMs: "__rigMs",
  weightStats: "__weightStats",
  beamLast: "__beamLast",
  fitInfo: "__fitInfo",
};

function get(key) {
  if (key in state) {
    const winKey = WINDOW_BRIDGE[key];
    if (winKey && typeof window !== "undefined" && window[winKey] !== undefined) {
      return window[winKey];
    }
    return state[key];
  }
  return undefined;
}

function set(key, value) {
  state[key] = value;
  const winKey = WINDOW_BRIDGE[key];
  if (winKey && typeof window !== "undefined") {
    window[winKey] = value;
  }
  const setFn = listeners.get(key);
  if (setFn) {
    setFn.forEach((fn) => {
      try { fn(value, key); } catch (_) {}
    });
  }
  return value;
}

function subscribe(key, fn) {
  if (!listeners.has(key)) listeners.set(key, new Set());
  listeners.get(key).add(fn);
  return () => listeners.get(key)?.delete(fn);
}

function snapshot() {
  const out = {};
  for (const k of Object.keys(state)) out[k] = get(k);
  return out;
}

export const radiEyeStore = { get, set, subscribe, snapshot };
export default radiEyeStore;
