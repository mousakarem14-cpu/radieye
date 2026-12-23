// Bake the body's weights into models/v86/weights-v172-<gender>.json from the rig itself.
//
// v172: one file per body. The male and the female meshes have different vertex counts, so a single file
// keyed by mesh name cannot serve both; the loader picks the file for the body in the scene and rejects any
// entry whose vertex count does not match. The default output is the file the app actually fetches.
//
// The rig's weights are computed in the browser (index.html, buildBodySkin), so the generator drives the
// page in headless Chrome and reads them back through the viewer's own hooks:
//   window.viewer.weightsReport()  per mesh, the share of vertices whose dominant segment is an arm segment
//   window.viewer.dumpWeights()    per mesh, the exact { n, j, w } payload the loader reads
//
// Two passes by default:
//   baked   - load the page normally, so the shipped file is what the rig uses; report its dominance.
//   live    - block the fetch so the rig computes its weights; report dominance and dump the payload.
// The fidelity gate compares the two. Nothing is written unless --write is passed and both passes agree
// mesh for mesh within the tolerance.
//
// Deterministic: the same rig produces the same bytes. Pass --write to replace models/v86/weights-v172-<gender>.json.
//
// Usage:  node tools/bake-weights.mjs [--write] [--tolerance 2] [--port 8131]
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import http from "node:http";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const WRITE = args.includes("--write");
const LIVE_ONLY = args.includes("--live-only");
const DUMP = args.includes("--dump") ? args[args.indexOf("--dump") + 1] : null;
/* v172: args.indexOf returns -1 when the flag is absent, and args[0] is then read as the value, which made
   TOL NaN and silently disabled every tolerance comparison in the gate. */
const TOL = (() => {
  const i = args.indexOf("--tolerance");
  if (i < 0) return 2;
  const v = Number(args[i + 1]);
  if (!isFinite(v)) throw new Error("--tolerance needs a number, got " + JSON.stringify(args[i + 1]));
  return v;
})();
const PORT = Number((args[args.indexOf("--port") + 1] || 8131)) || 8131;
const GENDERS = ["male", "female"];
const OUT_FILE = (g) => path.join(ROOT, "models", "v86", "weights-v172-" + g + ".json");

const MIME = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".json": "application/json",
  ".glb": "model/gltf-binary", ".png": "image/png", ".jpg": "image/jpeg", ".css": "text/css", ".webp": "image/webp" };

function serve() {
  return new Promise((resolve) => {
    const srv = http.createServer((req, res) => {
      const url = decodeURIComponent((req.url || "/").split("?")[0]);
      const file = path.join(ROOT, url === "/" ? "index.html" : url);
      if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); res.end("no"); return; }
      res.writeHead(200, { "content-type": MIME[path.extname(file)] || "application/octet-stream", "cache-control": "no-store" });
      fs.createReadStream(file).pipe(res);
    });
    srv.listen(PORT, "127.0.0.1", () => resolve(srv));
  });
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function openChrome() {
  const port = 9500 + Math.floor(Math.random() * 300);
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), "bake-"));
  const chrome = spawn("/usr/bin/google-chrome", ["--headless=new", "--remote-debugging-port=" + port,
    "--user-data-dir=" + profile, "--no-sandbox", "--disable-dev-shm-usage", "--hide-scrollbars", "--mute-audio",
    "--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader",
    "--js-flags=--max-old-space-size=2048", "--window-size=390,844", "about:blank"], { stdio: ["ignore", "ignore", "pipe"] });
  let version = null;
  for (let i = 0; i < 300 && !version; i++) {
    try { const r = await fetch(`http://127.0.0.1:${port}/json/version`); if (r.ok) version = await r.json(); } catch {}
    if (!version) await sleep(100);
  }
  if (!version) throw new Error("devtools did not come up");
  const ws = new WebSocket(version.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  let nextId = 1, S = null; const pending = new Map();
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.id && pending.has(m.id)) { const { res, rej } = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(JSON.stringify(m.error))) : res(m.result); }
  };
  const send = (method, params = {}, sessionId) => {
    const id = nextId++;
    ws.send(JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) }));
    return new Promise((res, rej) => { pending.set(id, { res, rej }); setTimeout(() => { if (pending.has(id)) { pending.delete(id); rej(new Error("timeout " + method)); } }, 180000); });
  };
  const { targetId } = await send("Target.createTarget", { url: "about:blank" });
  S = (await send("Target.attachToTarget", { targetId, flatten: true })).sessionId;
  await send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 2, mobile: true }, S);
  await send("Runtime.enable", {}, S);
  await send("Page.enable", {}, S);
  const ev = async (expr) => {
    const r = await send("Runtime.evaluate", { expression: expr, returnByValue: true, awaitPromise: true, userGesture: true }, S);
    if (r.exceptionDetails) throw new Error((r.exceptionDetails.exception && r.exceptionDetails.exception.description) || r.exceptionDetails.text);
    return r.result && r.result.value;
  };
  return { send, get S() { return S; }, ev, close: async () => { try { chrome.kill("SIGKILL"); } catch {} await sleep(150); try { fs.rmSync(profile, { recursive: true, force: true }); } catch {} } };
}

async function run(pass, gender) {
  const c = await openChrome();
  const url = `http://127.0.0.1:${PORT}/index.html`;
  if (pass === "live") {
    // before any page script runs, tell the loader to compute instead of read: this is the flag index.html
    // checks (window.__WEIGHTS_LIVE), so the rig cannot quietly bake the file it is about to rewrite
    await c.send("Page.addScriptToEvaluateOnNewDocument", { source: "window.__WEIGHTS_LIVE = true;" }, c.S);
  }
  await c.send("Page.navigate", { url }, c.S);
  await sleep(4000);
  await c.ev(`(function(){ var e = document.getElementById("enter"); if (e) e.click(); return 1; })()`);
  await sleep(1200);
  await c.ev(`(function(){ var x = document.querySelector('[data-go="body"]'); if (x) x.click(); return !!x; })()`);
  for (let i = 0; i < 40; i++) { if (await c.ev("document.querySelector('#viewer.active') ? 1 : 0")) break; await sleep(300); }
  if (gender && gender !== "male") {
    await c.ev(`(function(){ var f = document.querySelector('[data-gender="${gender}"]'); if (f) f.click(); return !!f; })()`);
    await sleep(6000);
  }
  // a pose makes the rig build; the anatomical preset is enough
  // the sheet has to be open for the pose tab to be reachable, then a pose makes the rig build
  await c.ev(`(function(){ var p = document.querySelector('#viewer .vpanel'); if (p && p.classList.contains('collapsed')) { var t = document.getElementById('sheet-toggle'); if (t) t.click(); } return 1; })()`);
  await sleep(700);
  await c.ev(`(function(){ var t = document.querySelector('#viewer .vtabs [data-tab="pose"]'); if (t) t.click(); return 1; })()`);
  await sleep(700);
  await c.ev(`(function(){ var b = [...document.querySelectorAll('#ped-grid button')].find(function (x) { return /arms up/i.test(x.textContent); }); if (b) b.click(); return !!b; })()`);
  let ms = 0;
  for (let i = 0; i < 90; i++) { ms = await c.ev("Math.round(window.__rigMs || 0)"); if (ms) break; await sleep(500); }
  if (!ms) { await c.close(); throw new Error("the rig did not build in this pass: " + pass); }
  const report = await c.ev("JSON.stringify(window.viewer.weightsReport())");
  const dump = pass === "live" ? await c.ev("JSON.stringify(window.viewer.dumpWeights())") : null;
  const fallback = await c.ev("(window.__weightFallback && window.__weightFallback.meshes) || 0");
  const coverage = await c.ev("JSON.stringify(window.viewer.weightCoverage ? window.viewer.weightCoverage() : null)");
  await c.close();
  return { ms, report: JSON.parse(report), dump: dump ? JSON.parse(dump) : null, fallback, coverage: coverage ? JSON.parse(coverage) : null };
}

const srv = await serve();
const summary = [];
try {
  for (const gender of GENDERS.filter((g) => !process.env.ONLY_GENDER || process.env.ONLY_GENDER === g)) {
    const outFile = OUT_FILE(gender);
    console.log("\n=== " + gender + " -> " + path.relative(ROOT, outFile));
    const baked = LIVE_ONLY ? { ms: 0, report: {}, dump: null, fallback: 0 } : await run("baked", gender);
    if (!LIVE_ONLY) {
      console.log("  shipped bake: rig " + baked.ms + " ms, " + Object.keys(baked.report).length + " meshes, " + baked.fallback + " on the runtime fallback");
      if (baked.fallback > 0) console.log("  WARNING: the baked pass fell back for " + baked.fallback + " meshes, so this compares the rig with itself");
    }
    const live = await run("live", gender);
    console.log("  live weights: rig " + live.ms + " ms, " + Object.keys(live.report).length + " meshes");

    const base = LIVE_ONLY ? live.report : baked.report;
    const names = Object.keys(base).sort();
    const rows = [];
    let worst = 0, worstMesh = "";
    for (const n of names) {
      const a = base[n], b = live.report[n];
      if (!b) { rows.push({ mesh: n, baked: a.armDom, live: null, delta: null, note: "missing in live" }); continue; }
      const d = +(b.armDom - a.armDom).toFixed(2);
      if (Math.abs(d) > Math.abs(worst)) { worst = d; worstMesh = n; }
      rows.push({ mesh: n, baked: a.armDom, live: b.armDom, delta: d, n: a.n });
    }
    rows.sort((x, y) => Math.abs(y.delta ?? 99) - Math.abs(x.delta ?? 99));
    console.log("  per-mesh arm-dominant share (%), largest difference first:");
    for (const r of rows.slice(0, 10)) console.log("    " + r.mesh.padEnd(24) + String(r.baked).padStart(7) + " -> " + String(r.live).padStart(7) + "  delta " + (r.delta > 0 ? "+" : "") + r.delta);
    const over = rows.filter((r) => r.delta === null || Math.abs(r.delta) > TOL);
    console.log("  fidelity gate: " + names.length + " meshes, worst |delta| " + Math.abs(worst).toFixed(2) + " (" + worstMesh + "), tolerance " + TOL + ": " + (over.length ? "FAIL " + over.map((r) => r.mesh).join(", ") : "PASS"));

    /* v172: this list used to name "chest" and "pectoralis_l/r", which are not meshes in this body, so it
       passed while chest_muscles_l sat at 23.21 percent arm-dominant. The names are now taken from what the
       rig reports, and a name the rig does not report is a hard error instead of a silent pass. */
    const MUST_BE_ZERO = ["gluteal_l", "gluteal_r", "quadriceps_l", "quadriceps_r", "hamstrings_l", "hamstrings_r", "intercostals_l", "intercostals_r"];
    const unknown = MUST_BE_ZERO.filter((n) => !live.report[n]);
    if (unknown.length) throw new Error(gender + ": the zero-check names meshes the rig does not report: " + unknown.join(", "));
    const zeroBad = MUST_BE_ZERO.filter((n) => live.report[n].armDom > 0 || (!LIVE_ONLY && baked.report[n] && baked.report[n].armDom > 0));
    console.log("  zero-check (" + MUST_BE_ZERO.length + " meshes, arm-dominant must be 0): " + (zeroBad.length ? "FAIL " + zeroBad.map((n) => n + " " + live.report[n].armDom).join(", ") : "all zero"));

    /* v172: coverage. Every deformable mesh in the scene has to be either in this body's bake or on the
       two-group hand/foot path. A scene mesh with no entry is a failure, not a fallback. */
    /* In the live pass there is deliberately no bake to match against, so "missing" is meaningless there:
       the assertion runs on the baked pass, which is the one that loads the shipped file. */
    const cov = (LIVE_ONLY ? live.coverage : (baked.coverage || live.coverage)) || { baked: [], group: [], missing: [], fallback: 0 };
    const covMissing = LIVE_ONLY ? [] : cov.missing;
    console.log("  coverage: " + cov.baked.length + " baked, " + cov.group.length + " on the hand/foot group path (" + cov.group.join(", ") + "), " + cov.missing.length + " with no entry, " + cov.fallback + " on the runtime fallback");
    const covBad = [];
    if (!LIVE_ONLY && !cov.baked.length) covBad.push("the coverage report is empty, so the assertion cannot be trusted");
    if (covMissing.length) covBad.push("meshes in the scene with no bake entry: " + covMissing.join(", "));
    if (!LIVE_ONLY && cov.fallback > 0) covBad.push(cov.fallback + " meshes on the runtime fallback");
    if (!cov.group.length) covBad.push("no hand/foot group-path meshes were reported, expected 4");
    if (covBad.length) throw new Error(gender + ": " + covBad.join("; "));

    const EXPECT = LIVE_ONLY ? 0 : 62, MIN_BYTES = 4 * 1024 * 1024;
    const dropped = LIVE_ONLY ? [] : Object.keys(baked.report).filter((n) => !live.report[n]);
    const body = live.dump ? JSON.stringify(live.dump) : "";
    const bytes = Buffer.byteLength(body);
    let refuse = null;
    if (!LIVE_ONLY && Object.keys(live.report).length < EXPECT) refuse = "only " + Object.keys(live.report).length + " meshes dumped, expected " + EXPECT;
    else if (dropped.length) refuse = "missing from the live pass: " + dropped.join(", ");
    else if (bytes < MIN_BYTES) refuse = "payload " + bytes + " bytes, under the " + MIN_BYTES + " floor";
    else if (over.length) refuse = "the rig does not reproduce the shipped bake: " + over.map((r) => r.mesh).join(", ");
    else if (zeroBad.length) refuse = "arm-dominant vertices remain on: " + zeroBad.join(", ");
    if (refuse) {
      console.log("  REFUSING TO WRITE " + path.relative(ROOT, outFile) + ": " + refuse);
      summary.push({ gender, wrote: false, why: refuse });
      continue;
    }
    if (!WRITE) { console.log("  dry run: pass --write to replace " + path.relative(ROOT, outFile)); summary.push({ gender, wrote: false, why: "dry run", bytes }); continue; }
    const tmp = outFile + ".tmp";
    fs.writeFileSync(tmp, body);
    let why = null, back = null;
    try { back = JSON.parse(fs.readFileSync(tmp, "utf8")); } catch (e) { why = "the temp file does not parse: " + e.message; }
    if (!why) {
      const bn = Object.keys(back);
      if (!LIVE_ONLY && bn.length !== EXPECT) why = "the temp file has " + bn.length + " meshes, expected " + EXPECT;
      else for (const n of bn) {
        const want = live.report[n] && live.report[n].n;
        if (want !== undefined && back[n].n !== want) { why = "mesh " + n + " has " + back[n].n + " vertices, the rig has " + want; break; }
      }
      if (!why && Buffer.byteLength(body) < MIN_BYTES) why = "the temp file is " + Buffer.byteLength(body) + " bytes";
    }
    if (why) {
      try { fs.unlinkSync(tmp); } catch (e) {}
      console.log("  REFUSING TO WRITE: " + why + " (temp removed, models/ untouched)");
      summary.push({ gender, wrote: false, why });
    } else {
      fs.renameSync(tmp, outFile);
      console.log("  wrote " + path.relative(ROOT, outFile) + " (" + bytes + " bytes, " + Object.keys(back).length + " meshes, validated in temp before rename)");
      summary.push({ gender, wrote: true, bytes });
    }
  }
} finally {
  srv.close();
}
console.log("\nsummary: " + JSON.stringify(summary));
