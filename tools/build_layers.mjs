// Splits RadiEye's anatomy GLBs into per-system files, simplifies what does not show,
// and writes a plain skin fallback that needs no mesh compression at all.
// Usage: node build-v86.mjs --out models/v86
import { NodeIO } from "@gltf-transform/core";
import { KHRMeshQuantization, EXTMeshoptCompression } from "@gltf-transform/extensions";
import { weld, simplify, quantize, meshopt, prune, dedup, cloneDocument } from "@gltf-transform/functions";
import { MeshoptDecoder, MeshoptEncoder, MeshoptSimplifier } from "meshoptimizer";
import fs from "node:fs";
import path from "node:path";

const argv = process.argv.slice(2);
const arg = (k, d) => { const i = argv.indexOf("--" + k); return i >= 0 ? argv[i + 1] : d; };
const out = arg("out", "models/v86");
const src = arg("src", "models");

await MeshoptDecoder.ready;
await MeshoptEncoder.ready;
await MeshoptSimplifier.ready;

const io = new NodeIO()
  .registerExtensions([KHRMeshQuantization, EXTMeshoptCompression])
  .registerDependencies({ "meshopt.decoder": MeshoptDecoder, "meshopt.encoder": MeshoptEncoder });

const SYSTEMS = ["skin", "skeleton", "organs", "vessels", "nerves", "muscles"];
// Per-system simplification: ratio is the vertex target, error is a fraction of mesh radius.
const LEVELS = {
  skin: { ratio: 0.5, error: 0.004 },
  skeleton: { ratio: 0.5, error: 0.004 },
  organs: { ratio: 0.5, error: 0.006 },
  vessels: { ratio: 0.4, error: 0.012 },
  nerves: { ratio: 0.5, error: 0.004 },
  muscles: { ratio: 0.4, error: 0.012 },
};
// The viewer splits these at load time and matches them by vertex count (LIMB_SPLIT in index.html),
// so their geometry has to stay byte-for-byte what v85 had.
const PROTECTED = ["hand_l", "hand_r", "foot_l", "foot_r", "teeth", "ribs_l", "ribs_r"];

function stats(doc) {
  let tris = 0, verts = 0, meshes = 0;
  for (const mesh of doc.getRoot().listMeshes()) {
    for (const prim of mesh.listPrimitives()) {
      meshes++;
      const idx = prim.getIndices();
      if (idx) tris += idx.getCount() / 3;
      verts += prim.getAttribute("POSITION").getCount();
    }
  }
  return { tris: Math.round(tris), verts, meshes };
}

// Copies the untouched geometry of a protected mesh from the source document into the target.
function restoreMeshes(target, source, names) {
  const wanted = new Set(names);
  const srcByName = new Map();
  for (const mesh of source.getRoot().listMeshes()) srcByName.set(mesh.getName(), mesh);
  let restored = 0;
  for (const mesh of target.getRoot().listMeshes()) {
    if (!wanted.has(mesh.getName())) continue;
    const srcMesh = srcByName.get(mesh.getName());
    if (!srcMesh) continue;
    const srcPrims = srcMesh.listPrimitives();
    mesh.listPrimitives().forEach((prim, i) => {
      const sp = srcPrims[i];
      if (!sp) return;
      for (const sem of prim.listSemantics()) {
        const sa = sp.getAttribute(sem);
        if (!sa) continue;
        prim.setAttribute(sem, target.createAccessor(sa.getName())
          .setType(sa.getType()).setArray(sa.getArray().slice()).setNormalized(sa.getNormalized()));
      }
      const si = sp.getIndices();
      if (si) prim.setIndices(target.createAccessor().setType("SCALAR").setArray(si.getArray().slice()));
    });
    restored++;
  }
  return restored;
}

fs.mkdirSync(out, { recursive: true });
const report = [];

for (const g of ["male", "female"]) {
  const file = path.join(src, `anatomy-${g}.glb`);
  const base = await io.read(file);
  const total = stats(base);
  const srcBytes = fs.statSync(file).size;
  report.push({ gender: g, system: "v85 single file", bytes: srcBytes, tris: total.tris, verts: total.verts, meshes: total.meshes });
  console.log(`${g}: source ${(srcBytes / 1e6).toFixed(2)} MB, ${total.tris} tris`);

  for (const sys of SYSTEMS) {
    const doc = cloneDocument(base);
    const scene = doc.getRoot().getDefaultScene() || doc.getRoot().listScenes()[0];
    for (const node of scene.listChildren()) if (node.getName() !== sys) node.dispose();
    await doc.transform(prune({ keepAttributes: false }));

    const before = stats(doc);
    const lv = LEVELS[sys];
    await doc.transform(
      weld({ tolerance: 0 }),
      simplify({ simplifier: MeshoptSimplifier, ratio: lv.ratio, error: lv.error, lockBorder: true }),
    );
    const restored = restoreMeshes(doc, base, PROTECTED);
    if (restored) console.log(`    restored full geometry for ${restored} split-at-load meshes`);
    await doc.transform(dedup(), quantize({ quantizePosition: 14, quantizeNormal: 10, quantizeTexcoord: 12, quantizeColor: 8, quantizeWeight: 12 }));
    doc.createExtension(EXTMeshoptCompression).setRequired(true);
    await doc.transform(meshopt({ encoder: MeshoptEncoder, level: "high" }));

    const target = path.join(out, `${g}-${sys}.glb`);
    await io.write(target, doc);
    const after = stats(doc);
    report.push({ gender: g, system: sys, bytes: fs.statSync(target).size, ...after, trisBefore: before.tris });
    console.log(`  ${sys.padEnd(9)} ${(fs.statSync(target).size / 1e6).toFixed(3)} MB  tris ${before.tris} -> ${after.tris}`);

    // A plain, uncompressed skin: what the viewer shows if a device cannot decode meshopt at all.
    if (sys === "skin") {
      const plain = cloneDocument(base);
      const pscene = plain.getRoot().getDefaultScene() || plain.getRoot().listScenes()[0];
      for (const node of pscene.listChildren()) if (node.getName() !== "skin") node.dispose();
      await plain.transform(prune({ keepAttributes: false }));
      await plain.transform(weld({ tolerance: 0 }), simplify({ simplifier: MeshoptSimplifier, ratio: 0.35, error: 0.01, lockBorder: true }));
      const ptarget = path.join(out, `${g}-skin-plain.glb`);
      await io.write(ptarget, plain);
      report.push({ gender: g, system: "skin-plain", bytes: fs.statSync(ptarget).size, ...stats(plain) });
      console.log(`  skin-plain ${(fs.statSync(ptarget).size / 1e6).toFixed(3)} MB (no compression)`);
    }
  }
}

fs.writeFileSync(path.join(out, "build-report.json"), JSON.stringify(report, null, 2));
for (const g of ["male", "female"]) {
  const s = report.find((r) => r.gender === g && r.system === "v85 single file").bytes;
  const split = report.filter((r) => r.gender === g && !["v85 single file", "skin-plain"].includes(r.system)).reduce((a, r) => a + r.bytes, 0);
  const skin = report.find((r) => r.gender === g && r.system === "skin").bytes;
  console.log(`${g}: ${(s / 1e6).toFixed(2)} MB -> ${(split / 1e6).toFixed(2)} MB total (${Math.round(100 - split / s * 100)}% smaller); first paint ${(skin / 1024).toFixed(0)} KB`);
}
