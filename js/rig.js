/* RadiEye v372: the pose rig, lifted out of app.html so the main model in index.html can pose.
   Extracted by brace matching, one whole declaration at a time, so no block is cut mid-statement.
   The model files carry no rig (male-skin.glb: 0 skins, no JOINTS_0), so the rig is measured from the
   mesh geometry by part name and the pose is written into vertex positions. Weights are fetched from
   models/v86/weights-v172-<sex>.json(.gz), the same files app.html fetches: nothing re-bakes here. */
import { LIMB_SPLIT } from "./tables.js";

export function makeRig(deps) {
  const THREE = deps.THREE;
  const scene = deps.scene;
  const yieldUI = deps.yieldUI || (() => new Promise((r) => setTimeout(r, 0)));
  const markDirty = deps.markDirty || (() => {});
  const viewerGender = deps.gender || "male";
  const __L = (t) => { (window.__riglog || (window.__riglog = [])).push(String(t)); };
  const pivot = { rotation: { y: 0 } };
  const orient = { rotation: { set() {}, clone() { return {}; }, copy() {} } };
  const applyCut = () => {};
  const applyCats = () => {};
  const projFrame = null;
  const frameNames = () => {};
  let needReframe = false;
  const cur = { scene: scene, rig: null, poseSig: "" };
  const whenModelDone = async () => {};
  const scheduleFit = () => {};
  const RIG_LIMIT_MS = 30000;
  let rigPrereqs = () => true;
  const finishModelStatus = () => {};
  const note = () => {};
  let bakedFor = null;
  const WEIGHTS_FILE = (g) => "./models/v86/weights-v172-" + g + ".json";
  const RIG_CHUNK = 32768;
  let splitDone = false;
  function splitOnce() { if (splitDone) return; splitDone = true; try { splitLimbBones(scene, viewerGender); } catch (e) { console.warn("rig: limb split failed", e); } }
  let rigBusy = false, posed = false, lastPc = 0, modelDoneResolve = null;
  const BAKED = true;

  /* POSE, digit keys, side keys, mirror, R and RA (app.html 2506-2540) */
  // Pose values (degrees). Positive flexion bends forward; abduction moves a limb outward; slider ranges are deliberately wide.
  const POSE = {};
  [
    "nFlex", "nLat", "nRot", "jawOpen",
    "tFlex", "tLat", "tRot",
    "lFlex", "llat", "lRot",
    "rsFlex", "rsAbd", "rsRot", "rElbow", "rPron", "rWrist", "rWristDev",
    "lsFlex", "lsAbd", "lsRot", "lElbow", "lPron", "lWrist", "lWristDev",
    "rhFlex", "rhAbd", "rhRot", "rKnee", "rAnkle", "rAnkleInv",
    "lhFlex", "lhAbd", "lhRot", "lKnee", "lAnkle", "lAnkleInv"
  ].forEach((k) => (POSE[k] = 0));
  // Fingers: <side>F<digit><joint>, digit 1 = thumb, joints a/b/c = MCP/PIP/DIP (thumb CMC/MCP/IP).
  // Toes: <side>T<digit><joint>, digit 1 = big toe (joints a/b = MTP/IP), others a/b/c = MTP/PIP/DIP. Positive = flexion.
  const DIGIT_KEYS = [];
  ["l", "r"].forEach((s) => { for (let d = 1; d <= 5; d++) { ["a", "b", "c"].forEach((j) => { DIGIT_KEYS.push(s + "F" + d + j); if (!(d === 1 && j === "c")) DIGIT_KEYS.push(s + "T" + d + j); }); DIGIT_KEYS.push(s + "F" + d + "s"); } });
  // <side>F<digit>s = spread: fingers 2-5 move sideways at the knuckle (positive = away from the middle finger, middle finger: toward the thumb); thumb = palmar abduction (away from the palm).
  const SPREAD_SIGN = { 2: 1, 3: 1, 4: -1, 5: -1 };
  DIGIT_KEYS.forEach((k) => (POSE[k] = 0));
  const SIDE_KEYS = {
    l: { sF: "lsFlex", sA: "lsAbd", sR: "lsRot", el: "lElbow", pr: "lPron", wr: "lWrist", wD: "lWristDev", hF: "lhFlex", hA: "lhAbd", hR: "lhRot", kn: "lKnee", an: "lAnkle", aI: "lAnkleInv" },
    r: { sF: "rsFlex", sA: "rsAbd", sR: "rsRot", el: "rElbow", pr: "rPron", wr: "rWrist", wD: "rWristDev", hF: "rhFlex", hA: "rhAbd", hR: "rhRot", kn: "rKnee", an: "rAnkle", aI: "rAnkleInv" }
  };
  const MIRROR = {
    lsFlex: "rsFlex", rsFlex: "lsFlex", lsAbd: "rsAbd", rsAbd: "lsAbd", lsRot: "rsRot", rsRot: "lsRot",
    lElbow: "rElbow", rElbow: "lElbow", lPron: "rPron", rPron: "lPron",
    lWrist: "rWrist", rWrist: "lWrist", lWristDev: "rWristDev", rWristDev: "lWristDev",
    lhFlex: "rhFlex", rhFlex: "lhFlex", lhAbd: "rhAbd", rhAbd: "lhAbd", lhRot: "rhRot", rhRot: "lhRot",
    lKnee: "rKnee", rKnee: "lKnee", lAnkle: "rAnkle", rAnkle: "lAnkle", lAnkleInv: "rAnkleInv", rAnkleInv: "lAnkleInv"
  };
  DIGIT_KEYS.forEach((k) => { MIRROR[k] = (k[0] === "l" ? "r" : "l") + k.slice(1); });
  const RA = (p, axis, rad) => new THREE.Matrix4().makeTranslation(p.x, p.y, p.z).multiply(new THREE.Matrix4().makeRotationAxis(axis, rad)).multiply(new THREE.Matrix4().makeTranslation(-p.x, -p.y, -p.z));
  const R = (p, axis, rad) => {
    const r = axis === "x" ? new THREE.Matrix4().makeRotationX(rad) : axis === "y" ? new THREE.Matrix4().makeRotationY(rad) : new THREE.Matrix4().makeRotationZ(rad);
    return new THREE.Matrix4().makeTranslation(p.x, p.y, p.z).multiply(r).multiply(new THREE.Matrix4().makeTranslation(-p.x, -p.y, -p.z));
  };
  /* LIMB_RULES (app.html 1461-1477) */
  const LIMB_RULES = [
    [/^(humerus|upper_arm_muscles)_(l|r)$/i, "arm_upper"],
    [/^(arteries_arm|veins_arm)_(l|r)$/i, "arm_split"],
    [/^(deltoid|rotator_cuff)_(l|r)$/i, "shoulder"],
    [/^(shoulder_muscles|scapula|clavicle|trapezius)_(l|r)$/i, "girdle"],
    [/^(forearm|forearm_muscles)_(l|r)$/i, "arm_lower"],
    [/^(hand|hand_muscles)_(l|r)$/i, "hand"],
    [/^(femur|quadriceps|hamstrings|adductors|thigh_muscles)_(l|r)$/i, "leg_upper"],
    [/^(lower_leg|calf|shin_muscles|patella|tibia|fibula)_(l|r)$/i, "leg_lower"],
    [/^(foot|foot_muscles)_(l|r)$/i, "foot"],
    [/^(arteries_leg|veins_leg)_(l|r)$/i, "leg_split"],
    [/^mandible$/i, "jaw"],
    [/^(skull|brain|brainstem|cerebellum|pituitary|cranial_nerves|eye|teeth|tongue|salivary_glands|arteries_head|veins_head)/i, "head"],
    [/^(spine_cervical|neck_muscles|larynx|pharynx|carotid|thyroid)/i, "neck"],
    [/^(spine_thoracic|ribs|sternum|intercostals|chest_muscles|heart|lung|bronchi|trachea|esophagus|thymus|diaphragm|aorta|vena_cava_superior|coronary_arteries|pulmonary_vessels|arteries_thorax|veins_thorax|back_muscles)/i, "thorax"],
    [/^(pelvis|sacrum|coccyx|pelvic_floor|gluteal|iliopsoas|reproductive|prostate|uterus|vagina|ovary|fallopian_tubes|bladder|arteries_pelvis|veins_pelvis)/i, "fixed"],
  ];
  /* centroidOf (app.html 1584-1588) */
  function centroidOf(pts) {
    const c = new THREE.Vector3(); const n = pts.length / 3;
    for (let i = 0; i < n; i++) { c.x += pts[3 * i]; c.y += pts[3 * i + 1]; c.z += pts[3 * i + 2]; }
    return c.multiplyScalar(1 / Math.max(n, 1));
  }
  /* buildDigits (app.html 1598-1634) */
  function buildDigits(nodes) {
    const out = {};
    ["l", "r"].forEach((s) => {
      out[s] = {};
      ["hand", "foot"].forEach((kind) => {
        const parts = nodes.filter((n) => n.obj.name === kind + "_" + s && n.obj.userData.seg);
        if (!parts.length || !parts[0].obj.userData.fr) return;
        const fr = parts[0].obj.userData.fr, V = (a) => new THREE.Vector3(a[0], a[1], a[2]);
        const da = V(fr.da), f = V(fr.f);
        const k = new THREE.Vector3().crossVectors(da, f).normalize();                       // flexion axis for the fingers and toes
        const kt = fr.w ? new THREE.Vector3().crossVectors(da, V(fr.w)).negate().normalize() : k.clone();   // thumb flexes across the palm
        const info = {};
        parts.forEach((n) => { const pts = worldPoints(n.obj); info[n.obj.userData.seg] = { pts, c: centroidOf(pts), grp: n.grp }; });
        const chains = {};
        for (let d = 1; d <= 5; d++) {
          const codes = DIGIT_SEGS[kind][d];
          let prevC = d === 1 && kind === "hand" ? (info.base ? info.base.c : null) : (info["mc" + d + "c"] || info["mc" + d + "c"] || {}).c;
          if (kind === "foot" && d === 1) prevC = (info.mc1c || info["mc1c"] || {}).c || null;
          const joints = [];
          let ok = !!prevC;
          codes.forEach((code) => {
            const seg = info[code];
            if (!seg || !prevC) { ok = false; return; }
            const dir = seg.c.clone().sub(prevC).normalize();
            joints.push({ grp: seg.grp, piv: proximalEnd(seg.pts, dir) });
            prevC = seg.c;
          });
          if (ok) chains[d] = joints;
        }
        const kd = fr.w ? new THREE.Vector3().crossVectors(da, V(fr.w)).normalize() : k.clone();   // toward the thumb side (radial deviation, finger spread)
        // Wrist axis: the proximal edge of the carpal bones, so the carpals stay joined to the radius and ulna when the hand bends.
        const wrist = kind === "hand" && info.base ? proximalEnd(info.base.pts, da) : null;
        out[s][kind] = { k, kt, kd, chains, wrist };
      });
    });
    return out;
  }
  /* buildSkinGrid (app.html 1713-1720) */
  function buildSkinGrid(pw, n) {
    const g = new Map();
    for (let i = 0; i < n; i++) {
      const key = Math.floor(pw[3 * i] / SKIN_CELL) + "," + Math.floor(pw[3 * i + 1] / SKIN_CELL) + "," + Math.floor(pw[3 * i + 2] / SKIN_CELL);
      let a = g.get(key); if (!a) { a = []; g.set(key, a); } a.push(i);
    }
    return g;
  }
  /* makeRegionFn (app.html 1769-1784) */
  function makeRegionFn(c) {
    const hy = c.hi.l ? c.hi.l.y : 0.91;
    const sy = (c.sh.l.y + c.sh.r.y) / 2;
    const ny = c.neckP ? c.neckP.y : sy;
    const latBound = Math.abs(c.sh.l.x) * 0.86;
    const shY = (c.sh.l.y + c.sh.r.y) / 2;
    return function (x, y, z) {
      if (y > ny) return "head";
      /* v162: the shoulder band experiment is NOT in this build. Narrowing the lateral bound near shoulder
         height produced a 112,740-byte bake instead of 5,177,426, so it broke the build rather than tuning
         it; the measurement is in CHANGELOG.md. */
      if (Math.abs(x) > latBound && y > hy - 0.30) return "arm";
      if (y < hy) return "leg";
      return "torso";
    };
  }
  /* splitLimbBones (app.html 2195-2241) */
  function splitLimbBones(scene, gender) {
    const tab = LIMB_SPLIT[gender];
    if (!tab) return;
    Object.keys(tab).forEach((name) => {
      const t = tab[name];
      const mesh = scene.getObjectByName(name);
      if (!mesh || !mesh.isMesh || !mesh.geometry.index || !mesh.parent) return;
      if (mesh.geometry.attributes.position.count !== t.v) return;
      const kind = name.startsWith("hand") ? "hand" : name.startsWith("foot") ? "foot" : "teeth";
      const sideName = /_l$/.test(name) ? "left" : /_r$/.test(name) ? "right" : "";
      const low = minIndexPerVertex(mesh.geometry), idx = mesh.geometry.index.array;
      // Pieces that never move relative to their parent bone are merged into one mesh (carpals, metacarpals, upper teeth).
      const groupOf = (code) => {
        if (kind === "teeth") return code === "l" ? "lower" : "base";
        if (code === "b") return "base";
        if (/^[2-5]c$/.test(code) || (kind === "foot" && code === "1c")) return "mc" + code;
        return code;
      };
      const buckets = new Map();
      for (let i = 0; i < idx.length; i += 3) {
        const code = t.r[String(low[idx[i]])] || (kind === "teeth" ? "u" : "b");
        const key = groupOf(code);
        if (!buckets.has(key)) buckets.set(key, []);
        buckets.get(key).push(i);
      }
      if (buckets.size < 2) return;
      buckets.forEach((tris, key) => {
        const piece = new THREE.Mesh(geometryFromTriangles(mesh.geometry, tris), mesh.material);
        piece.name = mesh.name;
        piece.position.copy(mesh.position); piece.quaternion.copy(mesh.quaternion); piece.scale.copy(mesh.scale);
        piece.userData.seg = key;
        let label = null, grp = null;
        if (kind === "teeth") { if (key === "lower") { grp = "jaw"; label = "Lower teeth"; } }
        else if (key === "base") label = kind === "hand" ? "Carpal bones (" + sideName + ")" : "Tarsal bones (" + sideName + ")";
        else {
          const code = key.replace(/^mc/, ""), d = +code[0], seg = code[1];
          label = DIGIT_NAME[kind][d] + ", " + SEG_NAME[kind][seg] + " (" + sideName + ")";
          if (!key.startsWith("mc") && !(kind === "foot" && seg === "c")) grp = (kind === "hand" ? "h" : "t") + code;
        }
        if (label) piece.userData.label = label;
        if (grp) piece.userData.limbGrp = grp;
        if (t.fr) piece.userData.fr = t.fr;
        mesh.parent.add(piece);
      });
      mesh.parent.remove(mesh);
    });
  }
  /* minIndexPerVertex (app.html 2181-2192) */
  function minIndexPerVertex(geom) {
    const idx = geom.index.array, n = geom.attributes.position.count;
    const parent = new Int32Array(n);
    for (let i = 0; i < n; i++) parent[i] = i;
    const find = (x) => { while (parent[x] !== x) { parent[x] = parent[parent[x]]; x = parent[x]; } return x; };
    for (let t = 0; t < idx.length; t += 3) { const a = find(idx[t]), b = find(idx[t + 1]), c = find(idx[t + 2]); parent[b] = a; parent[c] = a; }
    const low = new Int32Array(n).fill(2147483647);
    for (let i = 0; i < n; i++) { const r = find(i); if (i < low[r]) low[r] = i; }
    const out = new Int32Array(n);
    for (let i = 0; i < n; i++) out[i] = low[find(i)];
    return out;
  }
  /* proximalEnd (app.html 1590-1597) */
  function proximalEnd(pts, dir) {
    const n = pts.length / 3, proj = new Float32Array(n);
    let lo = Infinity, hi = -Infinity;
    for (let i = 0; i < n; i++) { const p = pts[3 * i] * dir.x + pts[3 * i + 1] * dir.y + pts[3 * i + 2] * dir.z; proj[i] = p; if (p < lo) lo = p; if (p > hi) hi = p; }
    const cut = lo + (hi - lo) * 0.1, e = new THREE.Vector3(); let k = 0;
    for (let i = 0; i < n; i++) if (proj[i] <= cut) { e.x += pts[3 * i]; e.y += pts[3 * i + 1]; e.z += pts[3 * i + 2]; k++; }
    return e.multiplyScalar(1 / Math.max(k, 1));
  }
  /* side (app.html 14182-14182) */
  function side() { return rtl() ? "right" : "left"; }
  /* DIGIT_SEGS (app.html 1574-1577) */
  const DIGIT_SEGS = {
    hand: { 1: ["1c", "1p", "1d"], 2: ["2p", "2m", "2d"], 3: ["3p", "3m", "3d"], 4: ["4p", "4m", "4d"], 5: ["5p", "5m", "5d"] },
    foot: { 1: ["1p", "1d"], 2: ["2p", "2m", "2d"], 3: ["3p", "3m", "3d"], 4: ["4p", "4m", "4d"], 5: ["5p", "5m", "5d"] }
  };
  /* the digit and segment names (app.html 2193-2194) */
  const DIGIT_NAME = { hand: ["", "Thumb", "Index finger", "Middle finger", "Ring finger", "Little finger"], foot: ["", "Big toe", "2nd toe", "3rd toe", "4th toe", "5th toe"] };
  const SEG_NAME = { hand: { c: "metacarpal", p: "proximal phalanx", m: "middle phalanx", d: "distal phalanx" }, foot: { c: "metatarsal", p: "proximal phalanx", m: "middle phalanx", d: "distal phalanx" } };
  /* CAT_RULES (app.html 1445-1452) and SKINNED_CATS (1710) */
  const CAT_RULES = [
    ["Skin", /^skin$/i],
    ["Muscles", /muscle|deltoid|trapezius|diaphragm|intercostal|pelvic_floor/i],
    ["Vessels", /arter|vein|aorta|vessel|coronary/i],
    ["Nerves", /nerve|spinal_cord/i],
    ["Skeleton", /skeleton|skull|spine|sternum|rib|pelvis|clav|scapul|humer|femur|tibia|fibula|radius|ulna|patell|vert/i],
    ["Organs", /brain|heart|lung|liver|gallbladder|appendix|colon|intestine|esophagus|larynx|reproductive|cerebellum|eye|stomach|spleen|kidney|pancrea|bladder|thyroid|organ|trachea/i],
  ];
  const SKINNED_CATS = new Set(["Skin", "Muscles", "Vessels", "Nerves"]);
  /* worldPoints (app.html 1578-1583) */
  function worldPoints(o) {
    const pos = o.geometry.attributes.position, n = pos.count, out = new Float32Array(n * 3), v = new THREE.Vector3();
    o.updateWorldMatrix(true, false);
    for (let i = 0; i < n; i++) { v.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld); out[3 * i] = v.x; out[3 * i + 1] = v.y; out[3 * i + 2] = v.z; }
    return out;
  }
  /* nearestSkinVertex (app.html 1725-1734) */
  function nearestSkinVertex(g, pw, x, y, z) {
    const cx = Math.floor(x / SKIN_CELL), cy = Math.floor(y / SKIN_CELL), cz = Math.floor(z / SKIN_CELL);
    let best = -1, bd = Infinity;
    for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) for (let dz = -1; dz <= 1; dz++) {
      const a = g.get((cx + dx) + "," + (cy + dy) + "," + (cz + dz)); if (!a) continue;
      for (let j = 0; j < a.length; j++) { const k = a[j]; const ex = pw[3 * k] - x, ey = pw[3 * k + 1] - y, ez = pw[3 * k + 2] - z, d = ex * ex + ey * ey + ez * ez; if (d < bd) { bd = d; best = k; } }
    }
    NEAREST_D = Math.sqrt(bd);
    return best;
  }
  /* nearestSkinVertexIn (app.html 1738-1755) */
  function nearestSkinVertexIn(g, pw, x, y, z, accept) {
    const cx = Math.floor(x / SKIN_CELL), cy = Math.floor(y / SKIN_CELL), cz = Math.floor(z / SKIN_CELL);
    let best = -1, bd = Infinity;
    for (let rad = 1; rad <= 3; rad++) {
      for (let dx = -rad; dx <= rad; dx++) for (let dy = -rad; dy <= rad; dy++) for (let dz = -rad; dz <= rad; dz++) {
        if (rad > 1 && Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz)) !== rad) continue;
        const a = g.get((cx + dx) + "," + (cy + dy) + "," + (cz + dz)); if (!a) continue;
        for (let j = 0; j < a.length; j++) {
          const k = a[j]; if (!accept(k)) continue;
          const ex = pw[3 * k] - x, ey = pw[3 * k + 1] - y, ez = pw[3 * k + 2] - z, d = ex * ex + ey * ey + ez * ez;
          if (d < bd) { bd = d; best = k; }
        }
      }
      if (best >= 0) { NEAREST_D = Math.sqrt(bd); return best; }
    }
    NEAREST_D = Math.sqrt(bd);
    return best;
  }
  /* bakedEntry (app.html 1792-1795) */
  function bakedEntry(name, count) {
    const t = bakedFor && bakedFor.table, e = t && name ? t[name] : null;
    return (e && e.n === count) ? e : null;
  }
  /* bakedMiss (app.html 1796-1802) */
  function bakedMiss(name, count) {
    const t = bakedFor && bakedFor.table, e = t && name ? t[name] : null;
    const fb = window.__weightFallback || (window.__weightFallback = { gender: (bakedFor && bakedFor.gender) || null, meshes: 0, verts: 0, byMesh: {} });
    fb.meshes++; fb.verts += count;
    fb.byMesh[name || "(unnamed)"] = { live: count, baked: e ? e.n : null };
    console.error("RadiEye weights: no baked entry for mesh " + (name || "(unnamed)") + " at " + count + " vertices (bake " + ((bakedFor && bakedFor.gender) || "none") + " has " + (e ? e.n + " vertices" : "no entry") + "); this mesh is on the runtime fallback.");
  }
  /* collectMuscleBoxes (app.html 1561-1572) */
  function collectMuscleBoxes(nodes) {
    const out = [];
    ["hand", "foot"].forEach((kind) => ["l", "r"].forEach((s) => {
      const mn = nodes.find((n) => n.obj.name === kind + "_muscles_" + s && n.obj.isMesh);
      const bones = nodes.filter((n) => n.obj.name === kind + "_" + s && n.obj.userData.seg);
      if (!mn || bones.length < 4) return;
      const boxes = new Map();
      bones.forEach((n) => { const b = new THREE.Box3().setFromObject(n.obj); if (!boxes.has(n.grp)) boxes.set(n.grp, b); else boxes.get(n.grp).union(b); });
      out.push({ mn, boxes });
    }));
    return out;
  }
  /* buildRig (app.html 1478-1558) */
  function buildRig(scene) {
    const box = (n) => { const o = scene.getObjectByName(n); return o ? new THREE.Box3().setFromObject(o) : null; };
    const ctr = (b) => b.getCenter(new THREE.Vector3());
    const bx = {};
    ["spine_lumbar", "spine_thoracic", "spine_cervical", "mandible", "humerus_l", "humerus_r", "femur_l", "femur_r", "eye_l", "eye_r"].forEach((n) => (bx[n] = box(n)));
    if (!bx.spine_lumbar || !bx.spine_cervical || !bx.humerus_l || !bx.humerus_r || !bx.femur_l || !bx.femur_r) return null;
    const midX = (ctr(bx.femur_l).x + ctr(bx.femur_r).x) / 2;
    const sgnL = Math.sign(ctr(bx.femur_l).x - midX) || 1;
    const sgn = { l: sgnL, r: -sgnL };
    let fwd = 1;
    if (bx.eye_l && bx.eye_r) fwd = Math.sign((ctr(bx.eye_l).z + ctr(bx.eye_r).z) / 2 - (ctr(bx.femur_l).z + ctr(bx.femur_r).z) / 2) || 1;
    const flex = -fwd; // sign that bends a joint forward
    const lum = bx.spine_lumbar, cer = bx.spine_cervical;
    const tho = bx.spine_thoracic || lum;
    const lumP = new THREE.Vector3(ctr(lum).x, lum.min.y, ctr(lum).z);
    const thoP = new THREE.Vector3(ctr(tho).x, bx.spine_thoracic ? tho.min.y : lum.max.y, ctr(tho).z);
    const neckP = new THREE.Vector3(ctr(cer).x, cer.min.y, ctr(cer).z);
    const man = bx.mandible;
    const jawP = man ? new THREE.Vector3(ctr(man).x, man.max.y, fwd > 0 ? man.min.z : man.max.z) : neckP.clone();
    /* v354: the chin end of the jaw. The segment runs from the hinge down the mandible, which is the
       direction the jaw opens, rather than through the face. */
    const jawTip = man ? new THREE.Vector3(ctr(man).x, man.min.y, fwd > 0 ? man.min.z : man.max.z) : neckP.clone();
    const top = (b) => new THREE.Vector3(ctr(b).x, b.max.y, ctr(b).z);
    const bot = (b) => new THREE.Vector3(ctr(b).x, b.min.y, ctr(b).z);
    const sh = {}, el = {}, hi = {}, kn = {}, wr = {}, an = {};
    ["l", "r"].forEach((s) => {
      const H = box("humerus_" + s), F = box("femur_" + s);
      sh[s] = top(H); el[s] = bot(H);
      hi[s] = top(F); kn[s] = bot(F);
      wr[s] = bot(box("forearm_" + s) || H);
      an[s] = bot(box("lower_leg_" + s) || F);
    });
    const nodes = [];
    scene.traverse((o) => {
      if (!o.isMesh || !o.parent) return;
      let grp = null, side = null, p = o;
      while (p && p !== scene && !grp) {
        for (const [re, g] of LIMB_RULES) {
          const m = re.exec(p.name || "");
          if (m) { grp = g; side = m[2] ? m[2].toLowerCase() : null; break; }
        }
        p = p.parent;
      }
      const c = ctr(new THREE.Box3().setFromObject(o));
      if (grp === "leg_split") grp = c.y >= kn[side || "l"].y ? "leg_upper" : "leg_lower";
      if (grp === "arm_split") grp = c.y >= el[side || "l"].y ? "arm_upper" : "arm_lower";
      if (o.userData.limbGrp) grp = o.userData.limbGrp;
      if (!grp) grp = c.y >= thoP.y ? "thorax" : (c.y >= lumP.y ? "trunk" : "fixed");
      o.parent.updateWorldMatrix(true, false);
      const pWorld = o.parent.matrixWorld.clone();
      nodes.push({ obj: o, grp, side: side || "l", base: o.matrix.clone(), pWorld, pInv: pWorld.clone().invert() });
    });
    const bones = {};
    scene.traverse((o) => {
      if (o.isBone && o.name) {
        bones[o.name.toLowerCase()] = { bone: o, rest: o.quaternion.clone() };
      }
    });
    const digits = buildDigits(nodes);
    /* v112: everything above needs the scene in its rest space and stays synchronous. The vertex
       weighting below only needs matrices that are already captured on each node (pWorld, base) and
       the geometry, so it can run after the scene is restored, in chunks, with the browser drawing
       between them. That is what turns an eleven second blocked task into a progress bar. */
    const muscleBoxes = collectMuscleBoxes(nodes);
    const hb = {}, fb = {}, handEnd = {}, footEnd = {};
    ["l", "r"].forEach((s) => {
      const h = box("hand_" + s), f = box("foot_" + s);
      handEnd[s] = h ? bot(h) : wr[s].clone().lerp(el[s], -0.45);
      footEnd[s] = f ? new THREE.Vector3(ctr(f).x, ctr(f).y, ctr(f).z + fwd * (f.max.z - f.min.z) * 0.25) : an[s].clone();
      if (f) footEnd[s].y = Math.max(f.min.y, an[s].y - 0.05);
    });
    const sk = box("skull");
    const headTop = sk ? top(sk) : neckP.clone().add(new THREE.Vector3(0, 0.3, 0));
    const hipC = new THREE.Vector3((hi.l.x + hi.r.x) / 2, (hi.l.y + hi.r.y) / 2 - 0.1, (hi.l.z + hi.r.z) / 2);
    const c = { hipC, lumP, thoP, neckP, headTop, sh, el, wr, hi, kn, an, handEnd, footEnd };
    const jobs = [
      { label: "hand and foot skin", share: 0.15, run: (onp) => buildMuscleSkins(nodes, muscleBoxes, onp) },
      { label: "body skin", share: 0.85, run: (onp) => buildBodySkin(nodes, c, onp) },
    ];
    return { rig: { flex, sgn, lumP, thoP, neckP, jawP, jawTip, sh, el, hi, kn, wr, an, nodes, bones, digits }, jobs };
  }
  /* buildMuscleSkins (app.html 1638-1677) */
  async function buildMuscleSkins(nodes, pre, onProgress) {
    const list = pre || [];
    for (let li = 0; li < list.length; li++) {
      const { mn, boxes } = list[li];
      const groups = [...boxes.keys()], gb = groups.map((g) => boxes.get(g));
      const geo = mn.obj.geometry, pos = geo.attributes.position, nor = geo.attributes.normal, n = pos.count;
      /* v172: hand and foot soft tissue is weighted to two bone groups per vertex (mn.skin below), not to the
         four segments a bake stores, so it has no bake entry and never reads one. It is registered as its own
         path instead of being reported as a fallback miss - that miss was the loud console error on every
         load, and it was wrong: nothing was falling back. */
      const gp = window.__weightGroupPath || (window.__weightGroupPath = { meshes: {}, verts: 0 });
      gp.meshes[mn.obj.name || "?"] = n; gp.verts += n;
      __L("group-path " + (mn.obj.name || "?"));
      const rest = mn.pWorld.clone().multiply(mn.base), Q = rest.clone().invert();
      const pl = new Float32Array(n * 3), nl = nor ? new Float32Array(n * 3) : null;
      const pw = new Float32Array(n * 3), nw = nor ? new Float32Array(n * 3) : null;
      const ia = new Uint8Array(n), ib = new Uint8Array(n), wa = new Float32Array(n);
      const v = new THREE.Vector3(), nm = new THREE.Vector3(), r3 = new THREE.Matrix3().setFromMatrix4(rest);
      const dist = new Float32Array(groups.length);
      for (let i = 0; i < n; i++) {
        v.fromBufferAttribute(pos, i); pl[3 * i] = v.x; pl[3 * i + 1] = v.y; pl[3 * i + 2] = v.z;
        v.applyMatrix4(rest); pw[3 * i] = v.x; pw[3 * i + 1] = v.y; pw[3 * i + 2] = v.z;
        if (nor) { nm.fromBufferAttribute(nor, i); nl[3 * i] = nm.x; nl[3 * i + 1] = nm.y; nl[3 * i + 2] = nm.z; nm.applyMatrix3(r3).normalize(); nw[3 * i] = nm.x; nw[3 * i + 1] = nm.y; nw[3 * i + 2] = nm.z; }
        let a = 0, b = -1;
        for (let g = 0; g < groups.length; g++) dist[g] = gb[g].distanceToPoint(v);
        for (let g = 1; g < groups.length; g++) if (dist[g] < dist[a]) a = g;
        for (let g = 0; g < groups.length; g++) if (g !== a && (b < 0 || dist[g] < dist[b])) b = g;
        const e = 0.01, da = dist[a] + e, db = (b < 0 ? dist[a] : dist[b]) + e;
        const wA = 1 / (da * da * da * da), wB = 1 / (db * db * db * db);
        ia[i] = a; ib[i] = b < 0 ? a : b; wa[i] = wA / (wA + wB);
        if ((i & (RIG_CHUNK - 1)) === (RIG_CHUNK - 1)) { if (onProgress) onProgress((li + i / n) / list.length); await yieldUI(); }
      }
      geo.setAttribute("position", new THREE.BufferAttribute(pl, 3).setUsage(THREE.DynamicDrawUsage));
      if (nor) geo.setAttribute("normal", new THREE.BufferAttribute(nl, 3).setUsage(THREE.DynamicDrawUsage));
      mn.obj.frustumCulled = false;
      mn.skin = { groups, ia, ib, wa, pw, nw, Q };
      if (onProgress) onProgress((li + 1) / list.length);
      await yieldUI();
    }
  }
  /* updateMuscleSkin (app.html 1678-1699) */
  function updateMuscleSkin(n, sideMats) {
    const sk = n.skin, geo = n.obj.geometry;
    const E = sk.groups.map((g) => sk.Q.clone().multiply(sideMats[g] || (g[0] === "t" ? sideMats.foot : sideMats.hand)).elements);
    const P = geo.attributes.position.array, N = geo.attributes.normal ? geo.attributes.normal.array : null;
    const { ia, ib, wa, pw, nw } = sk;
    for (let i = 0, c = wa.length; i < c; i++) {
      const A = E[ia[i]], B = E[ib[i]], w = wa[i], u = 1 - w, x = pw[3 * i], y = pw[3 * i + 1], z = pw[3 * i + 2];
      P[3 * i] = w * (A[0] * x + A[4] * y + A[8] * z + A[12]) + u * (B[0] * x + B[4] * y + B[8] * z + B[12]);
      P[3 * i + 1] = w * (A[1] * x + A[5] * y + A[9] * z + A[13]) + u * (B[1] * x + B[5] * y + B[9] * z + B[13]);
      P[3 * i + 2] = w * (A[2] * x + A[6] * y + A[10] * z + A[14]) + u * (B[2] * x + B[6] * y + B[10] * z + B[14]);
      if (N) {
        const a = nw[3 * i], b = nw[3 * i + 1], d = nw[3 * i + 2];
        const nx = w * (A[0] * a + A[4] * b + A[8] * d) + u * (B[0] * a + B[4] * b + B[8] * d);
        const ny = w * (A[1] * a + A[5] * b + A[9] * d) + u * (B[1] * a + B[5] * b + B[9] * d);
        const nz = w * (A[2] * a + A[6] * b + A[10] * d) + u * (B[2] * a + B[6] * b + B[10] * d);
        const l = Math.hypot(nx, ny, nz) || 1;
        N[3 * i] = nx / l; N[3 * i + 1] = ny / l; N[3 * i + 2] = nz / l;
      }
    }
    geo.attributes.position.needsUpdate = true;
    if (N) geo.attributes.normal.needsUpdate = true;
  }
  /* buildBodySkin (app.html 1803-2040) */
  async function buildBodySkin(nodes, c, onProgress) {
    const __rigT0 = (window.performance || Date).now();
    __L("build:start");
    const bakeGender = (typeof viewerGender === "string" && viewerGender) ? viewerGender : "male";
    if (!bakedFor || bakedFor.gender !== bakeGender) {
      let table = null;
      /* window.__WEIGHTS_LIVE is set by tools/bake-weights.mjs in its live pass: the rig must compute its own
         weights there instead of reading the file it is about to rewrite. */
      if (window.__WEIGHTS_LIVE !== true) {
        try {
          /* v384: weights ship gzipped only (.json.gz) — duplicate uncompressed .json files were removed
             in v380 (~10.1 MB saved). DecompressionStream is required; if missing, log an explicit error
             rather than fetching a non-existent .json file (404). */
          let raw = null;
          if (typeof DecompressionStream === "function") {
            try {
              const rz = await fetch(WEIGHTS_FILE(bakeGender) + ".gz", { cache: "force-cache" });
              if (rz.ok && rz.body) {
                raw = await new Response(rz.body.pipeThrough(new DecompressionStream("gzip"))).json();
                __L("fetch-gz " + bakeGender + " " + rz.status);
              }
            } catch (_gzErr) { __L("fetch-gz-err " + (_gzErr && _gzErr.message)); }
          }
          if (!raw) {
            __L("weights-gz-unavailable " + bakeGender);
            console.error("RadiEye rig: DecompressionStream unavailable or failed to load " + WEIGHTS_FILE(bakeGender) + ".gz");
          }
          if (raw) {
            const dec = {};
            const unb64 = (b2) => { const s2 = atob(b2), u = new Uint8Array(s2.length); for (let i = 0; i < s2.length; i++) u[i] = s2.charCodeAt(i); return u; };
            Object.keys(raw).forEach((k2) => { if (raw[k2] && raw[k2].n && raw[k2].j && raw[k2].w) dec[k2] = { n: raw[k2].n, j: unb64(raw[k2].j), w: unb64(raw[k2].w) }; });
            table = dec;
            __L("decode " + bakeGender + " " + Object.keys(dec).length);
          }
        } catch (e2) { table = null; __L("fetch-err " + (e2 && e2.message)); }
      }
      bakedFor = { gender: bakeGender, table };
      window.__BAKED = table;
      window.__weightFallback = { gender: bakeGender, meshes: 0, verts: 0, byMesh: {} };
    }
    __L("after-fetch");
    const REGION_AT = makeRegionFn(c);
    window.__latBound = +(Math.abs(c.sh.l.x) * 0.86).toFixed(3);
    const V = (x, y, z) => new THREE.Vector3(x, y, z);
    const segs = []; // { a, b, key:[side|null, group] }
    const add = (a, b, side, grp) => { if (a && b && a.distanceTo(b) > 1e-4) segs.push({ a, b, side, grp, r: 0 }); };
    add(c.hipC, c.lumP, null, "fixed");
    add(c.lumP, c.thoP, null, "trunk");
    add(c.thoP, c.neckP, null, "thorax");
    add(c.neckP, c.headTop, null, "head");
    ["l", "r"].forEach((s) => {
      add(c.neckP.clone().lerp(c.sh[s], 0.5), c.sh[s], s, "girdle");
      add(c.sh[s], c.el[s], s, "arm_upper");
      add(c.el[s], c.wr[s], s, "arm_lower");
      add(c.wr[s], c.handEnd[s], s, "hand");
      add(c.hi[s], c.kn[s], s, "leg_upper");
      add(c.kn[s], c.an[s], s, "leg_lower");
      add(c.an[s], c.footEnd[s], s, "foot");
    });
    /* v354: the jaw segment, appended after the left/right loop so indices 0-17 keep their meaning and
       every baked weight entry already shipped stays valid. Without it the rig's W.jaw had nothing to
       carry, so jaw-bound muscles followed the head and the fallback weighting pointed at nothing. */
    add(c.jawP, c.jawTip, null, "jaw");
    const ns = segs.length;
    const segD = (p, s) => {
      const abx = s.b.x - s.a.x, aby = s.b.y - s.a.y, abz = s.b.z - s.a.z;
      const apx = p.x - s.a.x, apy = p.y - s.a.y, apz = p.z - s.a.z;
      let t = (apx * abx + apy * aby + apz * abz) / (abx * abx + aby * aby + abz * abz);
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const dx = apx - t * abx, dy = apy - t * aby, dz = apz - t * abz;
      return Math.sqrt(dx * dx + dy * dy + dz * dz);
    };
    const meshes = nodes.filter((n) => n.obj.isMesh && SKINNED_CATS.has(n.obj.userData.cat) && !n.skin && n.obj.geometry.attributes.position)
      .sort((a, b) => (b.obj.userData.cat === "Skin") - (a.obj.userData.cat === "Skin"));
    let skinRef = null;
    for (let mi = 0; mi < meshes.length; mi++) {
      const mn = meshes[mi];
      const geo = mn.obj.geometry, pos = geo.attributes.position, nor = geo.attributes.normal, n = pos.count;
      const rest = mn.pWorld.clone().multiply(mn.base), Q = rest.clone().invert();
      const r3 = new THREE.Matrix3().setFromMatrix4(rest);
      const pl = new Float32Array(n * 3), nl = nor ? new Float32Array(n * 3) : null;
      const pw = new Float32Array(n * 3), nw = nor ? new Float32Array(n * 3) : null;
      const v = new THREE.Vector3(), nm = new THREE.Vector3();
      const BAKED = bakedEntry(mn.obj.name || "", pos.count) || (bakedMiss(mn.obj.name || "", pos.count), null);
      __L("body-mesh " + (mn.obj.name || "?") + " baked=" + !!BAKED);
      const D = BAKED ? null : new Float32Array(n * ns);
      for (let i = 0; i < n; i++) {
        v.fromBufferAttribute(pos, i); pl[3 * i] = v.x; pl[3 * i + 1] = v.y; pl[3 * i + 2] = v.z;
        v.applyMatrix4(rest); pw[3 * i] = v.x; pw[3 * i + 1] = v.y; pw[3 * i + 2] = v.z;
        if (nor) { nm.fromBufferAttribute(nor, i); nl[3 * i] = nm.x; nl[3 * i + 1] = nm.y; nl[3 * i + 2] = nm.z; nm.applyMatrix3(r3).normalize(); nw[3 * i] = nm.x; nw[3 * i + 1] = nm.y; nw[3 * i + 2] = nm.z; }
        if (!BAKED) for (let k = 0; k < ns; k++) D[i * ns + k] = segD(v, segs[k]);
        if ((i & (RIG_CHUNK - 1)) === (RIG_CHUNK - 1)) { if (onProgress) onProgress(((mi + i / n) / meshes.length)); await yieldUI(); }
      }
      if (/^gluteal_[lr]$/.test(mn.obj.name || "")) {
        const cc = (window.__cent || (window.__cent = {}));
        let sx = 0, sy = 0, sz = 0;
        for (let i = 0; i < n; i++) { sx += pw[3 * i]; sy += pw[3 * i + 1]; sz += pw[3 * i + 2]; }
        cc[mn.obj.name] = { n, centroid: [ +(sx / n).toFixed(3), +(sy / n).toFixed(3), +(sz / n).toFixed(3) ], restT: mn.obj.matrixWorld.elements.slice(12, 15).map((v) => +v.toFixed(3)) };
      }
      /* v324: the segment radii are the fallback path's, and only the fallback path reads them. With a
         baked entry the distance table above is never filled, so this pass used to scan n*ns zeros for
         a minimum that was always zero, push one value per vertex into a bucket and sort each bucket:
         35 MB of allocation across the male body, a 5.3 MB table for one intercostal mesh alone, and a
         full sort per mesh, all of it thrown away. It now runs only where its result is used. */
      if (!BAKED) {
      // Segment radius = median distance of the vertices that are nearest to it.
      const buckets = segs.map(() => []);
      for (let i = 0; i < n; i++) { let b = 0; for (let k = 1; k < ns; k++) if (D[i * ns + k] < D[i * ns + b]) b = k; buckets[b].push(D[i * ns + b]); }
      segs.forEach((s2, k) => { const a = buckets[k].sort((x, y) => x - y); s2.r = a.length ? a[a.length >> 1] : 0; s2.n = buckets[k].length; });
      }
      /* v160: the shoulder band. A vertex's weight for a segment is 1/(max(0, D - seg.r) + 0.006)^6, so the
         arm_upper segment's radius decides how much skin the arm carries. Left as the median distance, the
         deltoid stayed torso-dominant and the shoulder tore open when the arm rose. 0.11 units is the tube
         radius the earlier session found for this joint, and it is applied to the upper arm only. */
      /* v161: the deltoid is held by the girdle segment (55% of its vertices) rather than by the arm, so the
         lever is the girdle's radius, not the arm's. Shrinking the girdle's reach over the shoulder band lets
         the arm segment win the deltoid without touching any other region. */
      /* v161: the shoulder-band radius experiments are NOT in this build. The measurements that rejected
         them are recorded in CHANGELOG.md; the shipped weights are the shipped weights. */
      if (mn.obj.userData.cat === "Skin") {
        window.__segs = segs.map((s2, i) => ({ i, n: s2.n, r: +(s2.r || 0).toFixed(4), grp: s2.grp, side: s2.side, a: [s2.a.x, s2.a.y, s2.a.z].map((v) => +v.toFixed(3)), b: [s2.b.x, s2.b.y, s2.b.z].map((v) => +v.toFixed(3)), r: +s2.r.toFixed(4) }));
        window.__joints = {};
        ["hipC", "lumP", "thoP", "neckP", "headTop"].forEach((k) => { if (c[k]) window.__joints[k] = [c[k].x, c[k].y, c[k].z].map((v) => +v.toFixed(3)); });
        window.__joints.sh = { l: [c.sh.l.x, c.sh.l.y, c.sh.l.z].map((v) => +v.toFixed(3)), r: [c.sh.r.x, c.sh.r.y, c.sh.r.z].map((v) => +v.toFixed(3)) };
        window.__joints.el = { l: [c.el.l.x, c.el.l.y, c.el.l.z].map((v) => +v.toFixed(3)), r: [c.el.r.x, c.el.r.y, c.el.r.z].map((v) => +v.toFixed(3)) };
        window.__joints.hi = { l: [c.hi.l.x, c.hi.l.y, c.hi.l.z].map((v) => +v.toFixed(3)), r: [c.hi.r.x, c.hi.r.y, c.hi.r.z].map((v) => +v.toFixed(3)) };
      }

      /* v172: a mesh belongs to one region. The coordinate classifier cannot tell the outer hip from the
         hand beside it: with the arms hanging, the hip surface sits within 3 cm of the forearm and is
         labelled "arm", so gluteal_l took arm_lower and hand weights (measured 248 of 4,279 vertices,
         y 0.585-0.907, x 0.147-0.223). A mesh whose own vertices are mostly leg or torso takes no arm
         influence at all, by distance or by transfer. The skin is exempt: it is one mesh that genuinely
         covers the arms, so it keeps the per-vertex test. */
      let _ra = 0, _rl = 0, _rt = 0;
      for (let i = 0; i < n; i += 4) { const r = REGION_AT(pw[3 * i], pw[3 * i + 1], pw[3 * i + 2]); if (r === "arm") _ra++; else if (r === "leg") _rl++; else _rt++; }
      const meshRegion = (_ra > _rl && _ra > _rt) ? "arm" : (_rl >= _rt ? "leg" : "torso");
      const noArm = (mn.obj.userData.cat !== "Skin") && meshRegion !== "arm";
      /* v324: the trapezius rule is per mesh, not per vertex, and the transfer pass below reads it. It used
         to be declared inside the per-vertex loop, so the transfer pass hit a ReferenceError and the whole
         rig build threw away with "the pose rig could not be built" on any mesh without a baked entry.
         Measured on the male with the baked file bypassed: the build died on the second mesh at skin_1 and
         chest_muscles_l, so the fallback path has been dead code that never once produced a rig. */
      const nameNoArm = /^trapezius/i.test(mn.obj.name || "");
      /* v172: the same rule for the skin, but only where the vertex is unambiguously chest. Measured before
         this: of 772 skin vertices over the anterior chest (y 0.90-1.30, z > 0.05), 462 carried arm influence
         and 248 were arm-dominant, with samples like x -0.11, y 1.27, z 0.05 sitting 72 percent on arm_upper.
         That is what pulled the chest skin behind the ribcage at Arms up and let the ribs paint through. The
         shoulder band is left alone: the rule stops a shoulder-width below the shoulder line. */
      const shY = (c.sh.l.y + c.sh.r.y) / 2;
      const idx = new Uint8Array(n * SKIN_K), wt = new Float32Array(n * SKIN_K), dom = new Uint8Array(n), e = 0.006, ord = new Array(ns), w = new Float32Array(ns);
      if (BAKED) { for (let q2 = 0; q2 < n * SKIN_K; q2++) { idx[q2] = BAKED.j[q2]; wt[q2] = BAKED.w[q2] / 255; } for (let q2 = 0; q2 < n; q2++) dom[q2] = idx[q2 * SKIN_K]; }
      for (let i = 0; i < n && !BAKED; i++) {
        /* s^6 by multiplication; Math.pow in this loop was called once per vertex per segment. */
        let clamped = 0;
        /* v172: a vertex in the leg region may not be driven by an arm segment. With the arms hanging beside
           the hips, the top of the gluteal, quadriceps and hamstring meshes is closer to arm_upper than to
           leg_upper, so the raw distance weighting handed the outer hip to the arm and the meshes stretched
           from pelvis to raised hand. Measured before this guard, on the female rig: gluteal_l 5.8% and
           gluteal_r 4.75% of vertices arm-dominant. */
        const vreg = REGION_AT(pw[3 * i], pw[3 * i + 1], pw[3 * i + 2]);
        /* v181 gate: arm binding is decided per vertex in the bind pose, not by the mesh's majority region.
           The vertex's nearest segment is read from the distance table already computed above; a vertex whose
           nearest segment is an arm segment may take arm weight, one whose nearest segment is torso or leg
           may not. This replaces the per-mesh noArm test, which gave the female trapezius 27.77 against the
           male's 0.00 and left the latissimus with no arm weight at all. */
        let kNear = 0, dNear = Infinity;
        for (let k = 0; k < ns; k++) { const dk = D[i * ns + k]; if (dk < dNear) { dNear = dk; kNear = k; } }
        /* v181 gate: both conditions must hold. REGION_AT places the vertex in the arm region by
           coordinates, and the distance table says an arm segment is the nearest one in the bind pose.
           Coordinates alone over-fire on the female (her hip sits inside the arm band, her trapezius
           inside it at the shoulder); distance alone loses the rotator cuff, whose vertices are nearest
           the girdle segment. Together they hold the male's shipped numbers and pull the female back. */
        const armBoundV = vreg === "arm";
        /* v181: the trapezius is a shoulder-girdle muscle, not an arm muscle, and it must take no arm weight on
           either body. On the male it never crosses the arm band, so this is a no-op there; on the female its
           lateral third does cross it and would otherwise follow the arm and tear at the shoulder. */
        const noArmV = (mn.obj.userData.cat !== "Skin") && (!armBoundV || meshRegion === "leg" || nameNoArm);
        for (let k = 0; k < ns; k++) {
          if ((noArmV || vreg === "leg" || (vreg === "torso" && pw[3 * i + 2] > 0.03 && pw[3 * i + 1] < shY - 0.04)) && REGION_OF(segs[k].grp) === "arm") { w[k] = 0; ord[k] = k; continue; }
          const q = Math.max(0, D[i * ns + k] - segs[k].r) + e; if (q <= e * 1.0001) clamped++; const q2 = q * q, q3 = q2 * q; w[k] = 1 / (q3 * q3); ord[k] = k;
        }
        if (mn.obj.userData.cat === "Skin") { const T = (window.__tie || (window.__tie = { verts: 0, multi: 0, hist: {} })); T.verts++; if (clamped > 1) T.multi++; T.hist[clamped] = (T.hist[clamped] || 0) + 1; }
        ord.sort((a, b) => w[b] - w[a]);
        let sum = 0; for (let j = 0; j < SKIN_K; j++) sum += w[ord[j]];
        for (let j = 0; j < SKIN_K; j++) { idx[i * SKIN_K + j] = ord[j]; wt[i * SKIN_K + j] = w[ord[j]] / sum; }
        dom[i] = ord[0];
        if ((i & (RIG_CHUNK - 1)) === (RIG_CHUNK - 1)) { if (onProgress) onProgress(((mi + 0.5 + 0.4 * i / n) / meshes.length)); await yieldUI(); }
      }
      geo.setAttribute("position", new THREE.BufferAttribute(pl, 3).setUsage(THREE.DynamicDrawUsage));
      if (nor) geo.setAttribute("normal", new THREE.BufferAttribute(nl, 3).setUsage(THREE.DynamicDrawUsage));
      mn.obj.frustumCulled = false;
      if (BAKED) { } else if (mn.obj.userData.cat === "Skin") skinRef = { buildSkinGrid: null, grid: buildSkinGrid(pw, n), pw, idx, wt, dom };
      else if (skinRef) {

        // Muscles, vessels and nerves take the weights of the nearest skin vertex in the same body region,
        // so they move with the skin over them and not with whatever skin happens to be closest (v148).
        const stats = window.__weightStats || (window.__weightStats = { transferred: 0, rejected: 0, byMesh: {} });
        const mkey = mn.obj.userData.cat || "?";
        const st = stats.byMesh[mkey] || (stats.byMesh[mkey] = { transferred: 0, rejected: 0, crossRegion: 0, armToTorso: 0 });
        for (let i = 0; i < n; i++) {
          const mine = segs[dom[i]];
          const rMine = REGION_AT(pw[3 * i], pw[3 * i + 1], pw[3 * i + 2]);
          const accept = (k) => {
            const th = segs[skinRef.dom[k]];
            if (REGION_OF(th.grp) !== rMine) return false;
            if ((rMine !== "arm" || meshRegion === "leg" || nameNoArm) && REGION_OF(th.grp) === "arm") return false;
            return !mine.side || !th.side || mine.side === th.side;
          };
          const q = nearestSkinVertexIn(skinRef.grid, skinRef.pw, pw[3 * i], pw[3 * i + 1], pw[3 * i + 2], accept);
          if (q < 0 || NEAREST_D > 0.15) {
            /* v148: no skin vertex in this region within reach, so the vertex keeps its own four
               segment influences instead of following whatever skin happened to be closest. */
            st.rejected++; stats.rejected++; continue;
          }
          st.transferred++; stats.transferred++;
          { const q0 = nearestSkinVertex(skinRef.grid, skinRef.pw, pw[3 * i], pw[3 * i + 1], pw[3 * i + 2]);
            if (q0 >= 0) { const t0 = segs[skinRef.dom[q0]]; const r0 = REGION_OF(t0.grp);
              const side0 = !mine.side || !t0.side || mine.side === t0.side;
              if (r0 !== rMine || !side0) { st.crossRegion++; stats.crossRegion = (stats.crossRegion || 0) + 1;
                if (rMine === "arm" && r0 === "torso") { st.armToTorso++; stats.armToTorso = (stats.armToTorso || 0) + 1; } } } }
          for (let j = 0; j < SKIN_K; j++) { idx[i * SKIN_K + j] = skinRef.idx[q * SKIN_K + j]; wt[i * SKIN_K + j] = skinRef.wt[q * SKIN_K + j]; }
          if ((i & (RIG_CHUNK - 1)) === (RIG_CHUNK - 1)) { if (onProgress) onProgress(((mi + 0.9 + 0.1 * i / n) / meshes.length)); await yieldUI(); }
        }
      }
      mn.bskin = { segs: segs.map((s2) => ({ side: s2.side, grp: s2.grp })), idx, wt, pw, nw, Q, count: n };
      if (onProgress) onProgress((mi + 1) / meshes.length);
      await yieldUI();
    }
    window.__rigMs = (window.performance || Date).now() - __rigT0;
    /* v156: the status is written once at load, when the rig has not been built yet, and it said "Pose
       tools are not available for this model" from then on. The rig exists now, so the line is corrected. */
    try { if (typeof finishModelStatus === "function") finishModelStatus(true); } catch (e) {}
    if (window.__poseQueued) { window.__poseQueued = false; }
    __L("build:end");
  }
  /* updateBodySkin (app.html 2043-2068) */
  function updateBodySkin(n, W) {
    const sk = n.bskin, geo = n.obj.geometry;
    const E = sk.segs.map((s) => {
      const M = s.side ? W.sides[s.side][s.grp] : W[s.grp];
      return sk.Q.clone().multiply(M || W.fixed).elements;
    });
    const P = geo.attributes.position.array, N = geo.attributes.normal ? geo.attributes.normal.array : null;
    const { idx, wt, pw, nw } = sk, K = SKIN_K;
    for (let i = 0, c = sk.count; i < c; i++) {
      const x = pw[3 * i], y = pw[3 * i + 1], z = pw[3 * i + 2];
      let px = 0, py = 0, pz = 0, nx = 0, ny = 0, nz = 0;
      const a = N ? nw[3 * i] : 0, b = N ? nw[3 * i + 1] : 0, d = N ? nw[3 * i + 2] : 0;
      for (let j = 0; j < K; j++) {
        const w = wt[i * K + j]; if (w === 0) continue;
        const m = E[idx[i * K + j]];
        px += w * (m[0] * x + m[4] * y + m[8] * z + m[12]);
        py += w * (m[1] * x + m[5] * y + m[9] * z + m[13]);
        pz += w * (m[2] * x + m[6] * y + m[10] * z + m[14]);
        if (N) { nx += w * (m[0] * a + m[4] * b + m[8] * d); ny += w * (m[1] * a + m[5] * b + m[9] * d); nz += w * (m[2] * a + m[6] * b + m[10] * d); }
      }
      P[3 * i] = px; P[3 * i + 1] = py; P[3 * i + 2] = pz;
      if (N) { const l = Math.hypot(nx, ny, nz) || 1; N[3 * i] = nx / l; N[3 * i + 1] = ny / l; N[3 * i + 2] = nz / l; }
    }
    geo.attributes.position.needsUpdate = true;
    if (N) geo.attributes.normal.needsUpdate = true;
  }
  /* geometryFromTriangles (app.html 2088-2105) */
  function geometryFromTriangles(src, tris) {
    const pos = src.attributes.position, nrm = src.attributes.normal, idx = src.index.array;
    const remap = new Map(), out = [];
    const keep = (v) => { if (!remap.has(v)) remap.set(v, remap.size); return remap.get(v); };
    for (const t of tris) out.push(keep(idx[t]), keep(idx[t + 1]), keep(idx[t + 2]));
    const count = remap.size;
    const P = new Float32Array(count * 3), N = nrm ? new Float32Array(count * 3) : null;
    remap.forEach((k, v) => {
      P[k * 3] = pos.getX(v); P[k * 3 + 1] = pos.getY(v); P[k * 3 + 2] = pos.getZ(v);
      if (N) { N[k * 3] = nrm.getX(v); N[k * 3 + 1] = nrm.getY(v); N[k * 3 + 2] = nrm.getZ(v); }
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(P, 3));
    if (N) g.setAttribute("normal", new THREE.BufferAttribute(N, 3));
    g.setIndex(count > 65535 ? new THREE.Uint32BufferAttribute(out, 1) : new THREE.Uint16BufferAttribute(out, 1));
    g.computeBoundingBox();
    return g;
  }
  /* inRestSpace (app.html 2883-2896) */
    function inRestSpace(st, fn) {
      const yaw0 = pivot.rotation.y, or0 = orient.rotation.clone();
      const s0 = st.scene.scale.x, p0 = st.scene.position.clone();
      pivot.rotation.y = 0; orient.rotation.set(0, 0, 0);
      st.scene.scale.setScalar(1); st.scene.position.set(0, 0, 0);
      st.scene.updateMatrixWorld(true);
      try { return fn(); }
      finally {
        st.scene.scale.setScalar(s0); st.scene.position.copy(p0);
        pivot.rotation.y = yaw0; orient.rotation.copy(or0);
        st.scene.updateMatrixWorld(true);
        applyCut();
      }
    }
  /* ensureRig (app.html 2918-2965) */
    async function ensureRig(onProgress) {
      const __t0 = (window.performance || Date).now();
      __L("ensureRig:entry rig=" + (cur && cur.rig ? 1 : 0) + " prereq=" + (rigPrereqs ? rigPrereqs() : "?"));
      if (!cur || cur.rig) return !!cur;
      if (rigBusy || !rigPrereqs()) return false;
      rigBusy = true;
      const rec = cur;
      try {
        /* v326: the rig walks the scene once and keeps the meshes it finds. Built while the muscles
           were still streaming, it held the bones and the skin and nothing else: those meshes posed
           and the muscles that arrived a moment later never did, which reads as a body that moves
           its skin and not its muscle. Measured on the served build with the muscle file delayed by
           twelve seconds: the rig was built from 1 skinned mesh of 42. It waits for the last layer
           now, and the progress line says what it is waiting for. */
        if (!rec.done) {
          try { window.__rigState = "waiting-model"; } catch (e) {}
          __L("rig:wait-for-model");
          await whenModelDone(rec);
          try { window.__rigState = "building"; } catch (e) {}
          if (cur !== rec) return false;
          if (!rigPrereqs()) return false;
        }
        const parts = inRestSpace(rec, () => buildRig(rec.scene));
        if (!parts || !parts.rig) return false;
        const jobs = parts.jobs || [];
        const total = jobs.reduce((a, j) => a + j.share, 0) || 1;
        let done = 0;
        for (const job of jobs) {
          const base = done;
          await job.run((p2) => { if (onProgress) onProgress(Math.min(1, (base + job.share * Math.max(0, Math.min(1, p2 || 0))) / total)); });
          done += job.share;
          if (onProgress) onProgress(Math.min(1, done / total));
          await yieldUI();
        }
        if (cur !== rec) return false;
        rec.rig = parts.rig;
        __L("rig:set after " + Math.round((window.performance || Date).now() - __t0) + "ms");
      } catch (e) {
        console.warn("RadiEye: the pose rig could not be built.", e);
        return false;
      } finally { rigBusy = false; }
      applyPose();
      /* v154: the pose is written into the geometry, but the canvas is only redrawn when the loop is told it
         is dirty. With the baked weights the build finishes while the loop is idle, so a pose queued during
         the build was applied to the mesh and never painted. */
      if (typeof markDirty === "function") markDirty();
      return !!(cur && cur.rig);
    }
  /* applyPose (app.html 2966-3064) */
    function applyPose() {
      if (!cur || !cur.rig) return;
      const rig = cur.rig, d = Math.PI / 180, F = rig.flex, P = POSE;
      posed = Object.values(P).some((v) => Math.abs(v) > 0.01);
      /* v190perf: leaving the 3D screen and coming back re-ran the whole skin bake with the pose
         unchanged, which is per-vertex work on every skin and muscle mesh and shows up as a freeze
         on a phone. Nothing has moved if the pose values, the rig and the mesh count are the same,
         so the bake is skipped. A newly streamed chunk changes the mesh count, and a gender switch
         or a reload hands back a different record, so both still re-bake. */
      let meshN = 0;
      cur.scene.traverse((o) => { if (o.isMesh) meshN++; });
      const jb = (window.RadiEyeJoint && window.RadiEyeJoint.breakNow) ? window.RadiEyeJoint.breakNow() : null;
      const poseSig = JSON.stringify(P) + "|" + F + "|" + meshN + "|" + (jb ? jb.k + jb.side + jb.over.toFixed(1) : "");
      if (cur.poseSig === poseSig) { if (typeof markDirty === "function") markDirty(); return; }
      if (typeof scheduleFit === "function") scheduleFit();
      const Lm = R(rig.lumP, "y", (P.lRot || 0) * d).multiply(R(rig.lumP, "z", (P.llat || 0) * d)).multiply(R(rig.lumP, "x", F * (P.lFlex || 0) * d));
      const Tm = Lm.clone().multiply(R(rig.thoP, "y", (P.tRot || 0) * d).multiply(R(rig.thoP, "z", (P.tLat || 0) * d)).multiply(R(rig.thoP, "x", F * (P.tFlex || 0) * d)));
      const Nm = Tm.clone().multiply(R(rig.neckP, "y", (P.nRot || 0) * d).multiply(R(rig.neckP, "z", (P.nLat || 0) * d)).multiply(R(rig.neckP, "x", F * (P.nFlex || 0) * d)));
      const Jm = Nm.clone().multiply(R(rig.jawP, "x", -F * (P.jawOpen || 0) * d));
      const W = { fixed: new THREE.Matrix4(), trunk: Lm, thorax: Tm, neck: Nm, head: Nm, jaw: Jm, sides: {} };
      /* v255: past a sourced limit the bone separates at the joint. The rig already builds the
         distal groups from the joint's own matrix, so one translation placed at that matrix carries
         the whole distal chain with it: the forearm, hand and fingers move together at the elbow. */
      const jbSep = jb ? Math.min(0.09, 0.012 + 0.0016 * jb.over) : 0;
      const jbShift = (s, a, b) => {
        if (!jb || jb.side !== s || !a || !b) return null;
        const dir = b.clone().sub(a);
        if (dir.lengthSq() < 1e-9) return null;
        dir.normalize().multiplyScalar(jbSep);
        return new THREE.Matrix4().makeTranslation(dir.x, dir.y, dir.z);
      };
      ["l", "r"].forEach((s) => {
        const k = SIDE_KEYS[s], sg = rig.sgn[s];
        const Sh = Tm.clone().multiply(R(rig.sh[s], "z", sg * (P[k.sA] || 0) * d).multiply(R(rig.sh[s], "x", F * (P[k.sF] || 0) * d)).multiply(R(rig.sh[s], "y", sg * (P[k.sR] || 0) * d)));
        if (jb && jb.k === "shoulder") { const M = jbShift(s, rig.sh[s], rig.el[s]); if (M) Sh.premultiply(M); }
        const Sh6 = Tm.clone().multiply(R(rig.sh[s], "z", sg * (P[k.sA] || 0) * d * 0.7).multiply(R(rig.sh[s], "x", F * (P[k.sF] || 0) * d * 0.7)).multiply(R(rig.sh[s], "y", sg * (P[k.sR] || 0) * d * 0.7)));
        const Sg = Tm.clone().multiply(R(rig.sh[s], "z", sg * (P[k.sA] || 0) * d * 0.3).multiply(R(rig.sh[s], "x", F * (P[k.sF] || 0) * d * 0.3)));
        const El = Sh.clone().multiply(R(rig.el[s], "x", F * (P[k.el] || 0) * d)).multiply(R(rig.el[s], "y", sg * (P[k.pr] || 0) * d));
        if (jb && jb.k === "elbow") { const M = jbShift(s, rig.el[s], rig.wr[s]); if (M) El.premultiply(M); }
        const hfr = rig.digits && rig.digits[s] && rig.digits[s].hand;
        // With the measured palm frame the wrist bends toward the palm and deviates toward the thumb whatever the hand's rest orientation (male: palm forward, female: palm inward).
        const Wr = hfr
          ? El.clone().multiply(RA(hfr.wrist || rig.wr[s], hfr.k, (P[k.wr] || 0) * d)).multiply(RA(hfr.wrist || rig.wr[s], hfr.kd, (P[k.wD] || 0) * d))
          : El.clone().multiply(R(rig.wr[s], "x", F * (P[k.wr] || 0) * d)).multiply(R(rig.wr[s], "z", sg * (P[k.wD] || 0) * d));
        const Hi = R(rig.hi[s], "z", sg * (P[k.hA] || 0) * d).multiply(R(rig.hi[s], "x", F * (P[k.hF] || 0) * d)).multiply(R(rig.hi[s], "y", sg * (P[k.hR] || 0) * d));
        if (jb && jb.k === "hip") { const M = jbShift(s, rig.hi[s], rig.kn[s]); if (M) Hi.premultiply(M); }
        const Kn = Hi.clone().multiply(R(rig.kn[s], "x", -F * (P[k.kn] || 0) * d));
        if (jb && jb.k === "knee") { const M = jbShift(s, rig.kn[s], rig.an[s]); if (M) Kn.premultiply(M); }
        const An = Kn.clone().multiply(R(rig.an[s], "x", F * (P[k.an] || 0) * d)).multiply(R(rig.an[s], "z", sg * (P[k.aI] || 0) * d));
        if (jb && jb.k === "ankle") { const M = jbShift(s, rig.an[s], rig.footEnd[s]); if (M) An.premultiply(M); }
        W.sides[s] = { shoulder: Sh6, girdle: Sg, arm_upper: Sh, arm_lower: El, hand: Wr, leg_upper: Hi, leg_lower: Kn, foot: An };
        const dg = rig.digits && rig.digits[s];
        if (dg) {
          [["hand", "F", Wr], ["foot", "T", An]].forEach(([kind, letter, base]) => {
            const info = dg[kind];
            if (!info) return;
            Object.keys(info.chains).forEach((dn) => {
              let m = base;
              info.chains[dn].forEach((j, i) => {
                const ang = (P[s + letter + dn + "abc"[i]] || 0) * d;
                const axis = kind === "hand" && +dn === 1 ? info.kt : info.k;
                if (i === 0 && kind === "hand") {
                  const sp = (P[s + "F" + dn + "s"] || 0) * d;
                  if (sp) m = m.clone().multiply(RA(j.piv, +dn === 1 ? info.k : info.kd, +dn === 1 ? sp : SPREAD_SIGN[dn] * sp));
                }
                if (ang) m = m.clone().multiply(RA(j.piv, axis, ang));
                /* v255: a finger joint separates the same way, along the digit's own axis, so the
                   phalanx past the joint leaves the one before it */
                if (jb && jb.k === "digit" && jb.side === s && kind === "hand" && jb.digit &&
                    String(dn) === jb.digit.dn && "abc"[i] === jb.digit.seg) {
                  const nx2 = info.chains[dn][i + 1];
                  if (nx2 && nx2.piv && j.piv) {
                    const dv = nx2.piv.clone().sub(j.piv);
                    if (dv.lengthSq() > 1e-9) {
                      dv.normalize().multiplyScalar(jbSep);
                      m = new THREE.Matrix4().makeTranslation(dv.x, dv.y, dv.z).multiply(m);
                    }
                  }
                }
                W.sides[s][j.grp] = m;
              });
            });
          });
        }
      });
      for (const n of rig.nodes) {
        if (n.bskin) { updateBodySkin(n, W); continue; }
        if (n.skin) { W.sides[n.side][n.grp] = W.sides[n.side][n.grp] || new THREE.Matrix4(); updateMuscleSkin(n, W.sides[n.side]); n.obj.matrix.copy(n.pInv).multiply(n.pWorld).multiply(n.base); n.obj.matrix.decompose(n.obj.position, n.obj.quaternion, n.obj.scale); continue; }
        const Wm = (n.grp === "fixed" || n.grp === "trunk" || n.grp === "thorax" || n.grp === "neck" || n.grp === "head" || n.grp === "jaw") ? W[n.grp] : (W.sides[n.side][n.grp] || W.sides[n.side][n.grp[0] === "t" ? "foot" : "hand"]);
        n.obj.matrix.copy(n.pInv).multiply(Wm).multiply(n.pWorld).multiply(n.base);
        n.obj.matrix.decompose(n.obj.position, n.obj.quaternion, n.obj.scale);
      }

      cur.poseSig = poseSig;
      applyCats();
      /* v90: the pose moves the meshes, so a projection that is on screen frames its region again
         once the pose has been applied. Without this the frame was measured before the arm moved. */
      if (projFrame) { needReframe = true; frameNames(projFrame.names, projFrame.joint, projFrame.pad); }
    }
  /* preparePose (app.html 4172-4247) */
      function preparePose() {
        if (!cur || cur.rig) return Promise.resolve(!!(cur && cur.rig));
        const msg = document.getElementById("viewer-status");
        const bar = document.getElementById("pose-progress");
        const paint = (p2) => {
          const pc = Math.round(Math.max(0, Math.min(1, p2)) * 100);
          lastPc = pc;
          if (msg) { msg.classList.add("loading"); msg.style.setProperty("--p", pc + "%"); msg.textContent = "Preparing the pose tools… " + pc + "%"; }
          if (bar) { bar.hidden = false; bar.textContent = "Building the pose rig… " + pc + "%" + elapsedWord(); }
        };
        let lastPc = 0;
        const startedAt = Date.now();
        const elapsedWord = () => { const s = Math.round((Date.now() - startedAt) / 1000); return s >= 2 ? " · " + s + "s" : ""; };
        let tick = null;
        paint(0);
        tick = setInterval(() => {
          if (!bar || bar.hidden || bar.querySelector("button")) return;
          if (window.__rigState === "waiting-model") bar.textContent = "Waiting for the model to finish loading…" + elapsedWord();
          else bar.textContent = "Building the pose rig… " + lastPc + "%" + elapsedWord();
        }, 1000);
        return new Promise((res) => requestAnimationFrame(() => setTimeout(async () => {
          /* v257: a body whose rig never finished used to sit there with a progress line and nothing
             else said. The limit is measured rather than guessed: at 390 with the CPU throttled to a
             quarter speed the female rig took 5.6 s, so 12 s sits above twice the slow case and only
             fires where the build really has not finished. */
          /* v311: the 12 s limit turned a slow phone into a dead tool. It is now 45 s, it shows
             seconds elapsed as well as a percentage so a slow build looks alive, and when it does
             run out the line carries a Try again button instead of leaving the sliders off for the
             session. The late-finish restore below is unchanged. */
          const RIG_LIMIT_MS = 45000;
          /* v268: the rig is either building, finished, timed out on this device, or failed on this
             model. The status line used to collapse the first three into the last one, so a slow
             device was reported as a model that cannot be posed. */
          try { window.__rigState = "building"; } catch (e) {}
          let timedOut = false;
          const limit = new Promise((r) => setTimeout(() => { timedOut = true; r(false); }, RIG_LIMIT_MS));
          const build = ensureRig(paint);
          let ok = await Promise.race([build, limit]);
          if (!timedOut) { try { window.__rigState = ok ? "ok" : "failed"; } catch (e) {} }
          if (timedOut) {
            try { window.__rigState = "timeout"; } catch (e) {}
            const line = "The body has not moved yet: the pose rig is still building on this device (" +
              Math.round(RIG_LIMIT_MS / 1000) + " s so far). The joint controls record the angle, but the model only follows once the rig is ready.";
            if (window.RadiEyeJoint && window.RadiEyeJoint.note) window.RadiEyeJoint.note(line);
            document.querySelectorAll("#pose-sliders input[type=range]").forEach((r) => { r.disabled = true; });
            if (bar) {
              bar.hidden = false;
              bar.textContent = line + " ";
              const again = document.createElement("button");
              again.type = "button";
              again.textContent = "Try again";
              again.style.cssText = "margin-left:8px;padding:4px 10px;border-radius:999px;border:1px solid currentColor;background:transparent;color:inherit;font:inherit;cursor:pointer";
              again.addEventListener("click", () => { bar.hidden = true; bar.textContent = ""; preparePose(); });
              bar.appendChild(again);
            }
            /* if it does finish late, the tools come back rather than staying off for the session */
            build.then((done) => {
              if (!done) return;
              if (window.RadiEyeJoint && window.RadiEyeJoint.note) window.RadiEyeJoint.note("");
              document.querySelectorAll("#pose-sliders input[type=range]").forEach((r) => { r.disabled = false; });
            }).catch(() => {});
          }
          if (msg) {
            msg.classList.remove("loading"); msg.style.removeProperty("--p");
            msg.textContent = ok ? "Drag to rotate · pinch or scroll to zoom"
              : (timedOut ? "The body has not moved yet: the pose rig is still building (" + Math.round(RIG_LIMIT_MS / 1000) + " s). Try again below."
                : (window.__modelReady ? "Pose tools are not available for this model." : "Preparing the model…"));
          }
          if (bar && !timedOut) { bar.hidden = true; bar.textContent = ""; }
          if (tick) { clearInterval(tick); tick = null; }
          res(ok);
        }, 0)));
      }

  /* the small surface index.html needs: build once, then set a key and read a box back */
  return {
    build: (onProgress) => { splitOnce(); return ensureRig(onProgress); },
    limbSplit: () => splitLimbBones(scene, viewerGender),
    counts: () => { const out = {}; ["hand_l","hand_r","foot_l","foot_r"].forEach((n) => { const o = scene.getObjectByName(n); out[n] = o && o.geometry && o.geometry.attributes ? o.geometry.attributes.position.count : null; }); return out; },
    ready: () => !!(cur && cur.rig),
    /* the pose writes vertex positions; the host has to be told to draw, and its own dirty flag is the
       only thing the render loop reads, so it is marked here as well as inside applyPose */
    set: (k, deg) => { POSE[k] = +deg || 0; applyPose(); if (deps.markDirty) deps.markDirty(); return POSE[k]; },
    get: () => Object.assign({}, POSE),
    keys: () => Object.keys(POSE),
    digits: () => { const r = cur.rig; if (!r || !r.digits) return null;
      const out = {}; ["l","r"].forEach((sd) => { const d = r.digits[sd]; out[sd] = d ? { hand: d.hand ? Object.keys(d.hand.chains||{}).length : 0, foot: d.foot ? Object.keys(d.foot.chains||{}).length : 0 } : null; });
      return out; },
    boxAll: (name) => { const b = new THREE.Box3(); let n = 0;
      scene.traverse((o) => { if (o.isMesh && o.name === name) { b.expandByObject(o); n++; } });
      if (!n) return null; return { n: n, c: b.getCenter(new THREE.Vector3()).toArray(), size: b.getSize(new THREE.Vector3()).toArray() }; },
    height: () => { const sk = scene.getObjectByName("skull"), ft = scene.getObjectByName("foot_l");
      if (!sk || !ft) return null; const a = new THREE.Box3().setFromObject(sk), c = new THREE.Box3().setFromObject(ft);
      return { top: a.max.y, bottom: c.min.y, units: a.max.y - c.min.y }; },
    boxOf: (name) => { const o = scene.getObjectByName(name); if (!o) return null; const b = new THREE.Box3().setFromObject(o);
      return { c: b.getCenter(new THREE.Vector3()).toArray(), min: b.min.toArray(), max: b.max.toArray(),
               size: b.getSize(new THREE.Vector3()).toArray() }; },
    boxes: (names) => { const o2 = {}; names.forEach((n) => { const ob = scene.getObjectByName(n); o2[n] = ob ? new THREE.Box3().setFromObject(ob).getCenter(new THREE.Vector3()).toArray() : null; }); return o2; },
  };
}
