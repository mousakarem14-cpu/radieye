// Builds the v87 nerves layer: the scanned cranial nerves (re-simplified more gently) plus a real
// spinal cord from NIH 3D (Human Reference Atlas, Visible Human, CC BY 4.0), fitted to this body.
// Usage: node build-nerves.mjs --out /workspace/assets/v87
import { NodeIO } from "@gltf-transform/core";
import { KHRMeshQuantization, EXTMeshoptCompression } from "@gltf-transform/extensions";
import { weld, simplify, quantize, meshopt, prune, dedup, cloneDocument } from "@gltf-transform/functions";
import { MeshoptDecoder, MeshoptEncoder, MeshoptSimplifier } from "meshoptimizer";
import fs from "node:fs";
import path from "node:path";

const argv = process.argv.slice(2);
const arg = (k, d) => { const i = argv.indexOf("--" + k); return i >= 0 ? argv[i + 1] : d; };
const outDir = arg("out", "/workspace/assets/v87");
const layerDir = arg("layers", "/workspace/v86/models/v86");

await MeshoptDecoder.ready; await MeshoptEncoder.ready; await MeshoptSimplifier.ready;
const io = new NodeIO().registerExtensions([KHRMeshQuantization, EXTMeshoptCompression])
  .registerDependencies({ "meshopt.decoder": MeshoptDecoder, "meshopt.encoder": MeshoptEncoder });

// Measured in the browser from models/v86 (metres, the same space as the body model).
const FIT = {
  male: {
    stub: { top: 1.5723, bottom: 1.5367, cx: 0.0, cz: -0.0423 },
    lumbarTop: 1.157,
    canal: [[1.5595, -0.0442], [1.4547, -0.0501], [1.1281, -0.0501], [1.157, -0.0337], [0.973, -0.0337]],
    cord: "/workspace/assets/spinal/nih-male-2110232.glb",
  },
  female: {
    stub: { top: 1.4939, bottom: 1.453, cx: 0.0006, cz: -0.024 },
    lumbarTop: 1.1025,
    canal: [[1.4794, -0.03], [1.358, -0.0437], [1.0803, -0.0437], [1.1025, -0.0305], [0.9592, -0.0305]],
    cord: "/workspace/assets/spinal/nih-female-2110151.glb",
  },
};
const CONUS_BELOW_LUMBAR_TOP = 0.017;   // conus medullaris sits at L1-L2

function primArrays(doc) {
  const pos = [], idx = [];
  let base = 0;
  for (const mesh of doc.getRoot().listMeshes()) {
    for (const prim of mesh.listPrimitives()) {
      const a = prim.getAttribute("POSITION").getArray();
      const i = prim.getIndices() ? prim.getIndices().getArray() : null;
      for (let k = 0; k < a.length; k++) pos.push(a[k]);
      if (i) for (let k = 0; k < i.length; k++) idx.push(i[k] + base);
      else for (let k = 0; k < a.length / 3; k++) idx.push(k + base);
      base += a.length / 3;
    }
  }
  return { pos: Float32Array.from(pos), idx: Uint32Array.from(idx) };
}

function computeNormals(pos, idx) {
  const n = new Float32Array(pos.length);
  for (let t = 0; t < idx.length; t += 3) {
    const a = idx[t] * 3, b = idx[t + 1] * 3, c = idx[t + 2] * 3;
    const ux = pos[b] - pos[a], uy = pos[b + 1] - pos[a + 1], uz = pos[b + 2] - pos[a + 2];
    const vx = pos[c] - pos[a], vy = pos[c + 1] - pos[a + 1], vz = pos[c + 2] - pos[a + 2];
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    for (const v of [a, b, c]) { n[v] += nx; n[v + 1] += ny; n[v + 2] += nz; }
  }
  for (let i = 0; i < n.length; i += 3) {
    const l = Math.hypot(n[i], n[i + 1], n[i + 2]) || 1;
    n[i] /= l; n[i + 1] /= l; n[i + 2] /= l;
  }
  return n;
}

function simplifyDoc(doc, ratio, error) {
  return doc.transform(weld({ tolerance: 0 }), simplify({ simplifier: MeshoptSimplifier, ratio, error, lockBorder: true }));
}

fs.mkdirSync(outDir, { recursive: true });
const report = {};

for (const g of ["male", "female"]) {
  const f = FIT[g];
  // 1. the cord from NIH 3D, simplified to a sane budget first
  const cordDoc = await io.read(f.cord);
  const before = primArrays(cordDoc);
  await simplifyDoc(cordDoc, g === "male" ? 0.85 : 0.09, 0.0025);
  const { pos, idx } = primArrays(cordDoc);

  // 2. fit: uniform scale on y, then recentre z onto this body's canal so the cord stays inside it
  let yMin = Infinity, yMax = -Infinity, xSum = 0, count = 0;
  for (let i = 0; i < pos.length; i += 3) { yMin = Math.min(yMin, pos[i + 1]); yMax = Math.max(yMax, pos[i + 1]); xSum += pos[i]; count++; }
  const conus = f.lumbarTop - CONUS_BELOW_LUMBAR_TOP;
  const s = (f.stub.top - conus) / (yMax - yMin);
  const ty = f.stub.top - yMax * s;
  const tx = f.stub.cx - (xSum / count) * s;
  // canal centre z at a height, from the spine centroids of this body
  const canal = f.canal.slice().sort((a, b) => b[0] - a[0]);
  const canalZ = (y) => {
    if (y >= canal[0][0]) return canal[0][1];
    for (let i = 0; i < canal.length - 1; i++) {
      const [y0, z0] = canal[i], [y1, z1] = canal[i + 1];
      if (y <= y0 && y >= y1) { const t = (y0 - y) / Math.max(1e-6, y0 - y1); return z0 + (z1 - z0) * t; }
    }
    return canal[canal.length - 1][1];
  };
  // the cord's own centreline z per height band, so its local shape survives the recentring
  const BANDS = 24;
  const bandSum = new Float64Array(BANDS), bandN = new Float64Array(BANDS);
  for (let i = 0; i < pos.length; i += 3) {
    const y = pos[i + 1] * s + ty;
    const b = Math.min(BANDS - 1, Math.max(0, Math.floor(((y - conus) / (f.stub.top - conus)) * BANDS)));
    bandSum[b] += pos[i + 2] * s; bandN[b] += 1;
  }
  const bandMean = Array.from(bandSum, (v, i) => (bandN[i] ? v / bandN[i] : 0));
  const smooth = bandMean.map((v, i) => (bandMean[Math.max(0, i - 1)] + v + bandMean[Math.min(BANDS - 1, i + 1)]) / 3);
  const newPos = new Float32Array(pos.length);
  for (let i = 0; i < pos.length; i += 3) {
    const y = pos[i + 1] * s + ty;
    const b = Math.min(BANDS - 1, Math.max(0, Math.floor(((y - conus) / (f.stub.top - conus)) * BANDS)));
    newPos[i] = pos[i] * s + tx;
    newPos[i + 1] = y;
    newPos[i + 2] = canalZ(y) + (pos[i + 2] * s - smooth[b]);
  }
  const normals = computeNormals(newPos, idx);

  // 3. the layer: drop the 400-triangle stub, rebuild the cranial nerves a little more gently, add the cord
  const layer = await io.read(path.join(layerDir, `${g}-nerves.glb`));
  const root = layer.getRoot();
  for (const node of root.listNodes()) if (node.getName() === "spinal_cord") node.dispose();
  await layer.transform(prune());
  await simplifyDoc(layer, 0.8, 0.0015);

  const scene = root.getDefaultScene() || root.listScenes()[0];
  const nervesGroup = scene.listChildren().find((n) => n.getName() === "nerves") || scene.listChildren()[0];
  const mesh = layer.createMesh("spinal_cord");
  const prim = layer.createPrimitive();
  prim.setAttribute("POSITION", layer.createAccessor().setType("VEC3").setArray(newPos));
  prim.setAttribute("NORMAL", layer.createAccessor().setType("VEC3").setArray(normals));
  prim.setIndices(layer.createAccessor().setType("SCALAR").setArray(idx));
  mesh.addPrimitive(prim);
  const node = layer.createNode("spinal_cord").setMesh(mesh);
  nervesGroup.addChild(node);

  await layer.transform(dedup(), quantize({ quantizePosition: 14, quantizeNormal: 10, quantizeTexcoord: 12, quantizeColor: 8, quantizeWeight: 12 }));
  layer.createExtension(EXTMeshoptCompression).setRequired(true);
  await layer.transform(meshopt({ encoder: MeshoptEncoder, level: "high" }));
  const target = path.join(outDir, `${g}-nerves.glb`);
  await io.write(target, layer);
  const bytes = fs.statSync(target).size;
  report[g] = { bytes, cordTrisBefore: before.idx.length / 3, cordTris: idx.length / 3, scale: +s.toFixed(4) };
  console.log(g, "cord tris", before.idx.length / 3, "->", idx.length / 3, " scale", s.toFixed(4), " layer", (bytes / 1024).toFixed(0), "KB");
}
fs.writeFileSync(path.join(outDir, "nerves-report.json"), JSON.stringify(report, null, 2));
