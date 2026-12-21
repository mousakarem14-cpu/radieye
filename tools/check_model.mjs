// Checks a GLB model against the names the viewer expects. Run it after any change to the models.
// Usage: node tools/check_model.mjs models/anatomy-male.glb
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const here = path.dirname(fileURLToPath(import.meta.url));
const files = process.argv.slice(2);
if (!files.length) { console.error("usage: node tools/check_model.mjs <model.glb> [more.glb ...]"); process.exit(1); }

// v86: the body is split into layer files, so this accepts several files and checks the names of all of them together.
const names = new Set();
for (const file of files) {
  const buf = fs.readFileSync(file);
  if (buf.toString("ascii", 0, 4) !== "glTF") { console.error("not a GLB file: " + file); process.exit(1); }
  let json = null, off = 12;
  while (off < buf.length) {
    const len = buf.readUInt32LE(off), type = buf.readUInt32LE(off + 4);
    if (type === 0x4e4f534a) json = JSON.parse(buf.toString("utf8", off + 8, off + 8 + len));
    off += 8 + len;
  }
  let tris = 0;
  for (const m of json.meshes || []) for (const p of m.primitives) if (p.indices !== undefined) tris += json.accessors[p.indices].count / 3;
  for (const n of json.nodes || []) if (n.name) names.add(n.name.toLowerCase());
  console.log(`${path.basename(file)}: ${(json.meshes || []).length} meshes, about ${Math.round(tris).toLocaleString("en-US")} triangles, ${(json.nodes || []).length} nodes`);
}

// The organ-to-mesh table lives in index.html; read it so this check always matches the app.
const html = fs.readFileSync(path.join(here, "..", "index.html"), "utf8");
const block = html.match(/const ORGAN_TO_MESHES = (\{[\s\S]*?\n  \});/);
const table = block ? new Function("return " + block[1])() : {};
const needed = new Set(Object.values(table).flat());
const generated = (n) => /^(ribs_[lr]_\d\d|thyroid_)/.test(n); // created at load time by the viewer
const missing = [...needed].filter((n) => !names.has(n) && !generated(n));

console.log(missing.length
  ? "MISSING (the viewer cannot highlight these): " + missing.join(", ")
  : "OK: every organ name the viewer uses is in this model");
process.exit(missing.length ? 2 : 0);
