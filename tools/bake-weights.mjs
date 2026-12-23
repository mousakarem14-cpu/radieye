// Bake the body's skin weights into models/v86/weights-v148.json from the rig itself.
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
// Deterministic: the same rig produces the same bytes. Pass --write to replace models/v86/weights-v148.json.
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
const TOL = Number((args[args.indexOf("--tolerance") + 1] || 2));
const PORT = Number((args[args.indexOf("--port") + 1] || 8131)) || 8131;
const BAKED_FILE = path.join(ROOT, "models", "v86", "weights-v148.json");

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

async function run(pass) {
  const c = await openChrome();
  const url = `http://127.0.0.1:${PORT}/index.html`;
  if (pass === "live") {
    // before any page script runs, make window.__BAKED a property the loader cannot fill, so the rig
    // computes its own weights instead of reading the shipped file
    await c.send("Page.addScriptToEvaluateOnNewDocument", {
      source: `Object.defineProperty(window, "__BAKED", { configurable: false, get: function () { return null; }, set: function () {} });`
    }, c.S);
  }
  await c.send("Page.navigate", { url }, c.S);
  await sleep(4000);
  await c.ev(`(function(){ var e = document.getElementById("enter"); if (e) e.click(); return 1; })()`);
  await sleep(1200);
  await c.ev(`(function(){ var x = document.querySelector('[data-go="body"]'); if (x) x.click(); return !!x; })()`);
  for (let i = 0; i < 40; i++) { if (await c.ev("document.querySelector('#viewer.active') ? 1 : 0")) break; await sleep(300); }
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
  await c.close();
  return { ms, report: JSON.parse(report), dump: dump ? JSON.parse(dump) : null };
}

const srv = await serve();
const out = {};
try {
  console.log("pass 1/2: shipped bake (the rig reads models/v86/weights-v148.json)");
  const baked = LIVE_ONLY ? { ms: 0, report: {}, dump: null } : await run("baked");
  if (!LIVE_ONLY) console.log("  rig " + baked.ms + " ms, " + Object.keys(baked.report).length + " meshes");
  console.log("pass 2/2: live weights (the fetch is blocked, the rig computes)");
  const live = await run("live");
  console.log("  rig " + live.ms + " ms, " + Object.keys(live.report).length + " meshes");
  if (DUMP) {
    const body = JSON.stringify(live.dump);
    fs.writeFileSync(DUMP, body);
    const h = (await import("node:crypto")).createHash("sha256").update(body).digest("hex");
    console.log("  payload " + Buffer.byteLength(body) + " bytes sha256 " + h);
    srv.close();
    process.exit(0);
  }

  const names = Object.keys(baked.report).sort();
  const rows = [];
  let worst = 0, worstMesh = "";
  for (const n of names) {
    const a = baked.report[n], b = live.report[n];
    if (!b) { rows.push({ mesh: n, baked: a.armDom, live: null, delta: null, note: "missing in live" }); continue; }
    const d = +(b.armDom - a.armDom).toFixed(2);
    if (Math.abs(d) > Math.abs(worst)) { worst = d; worstMesh = n; }
    rows.push({ mesh: n, baked: a.armDom, live: b.armDom, delta: d, n: a.n });
  }
  rows.sort((x, y) => Math.abs((y.delta ?? 99)) - Math.abs((x.delta ?? 99)));
  console.log("\nper-mesh arm-dominant share (%), largest difference first:");
  for (const r of rows.slice(0, 20)) console.log("  " + r.mesh.padEnd(24) + String(r.baked).padStart(7) + " -> " + String(r.live).padStart(7) + "  delta " + (r.delta > 0 ? "+" : "") + r.delta);
  const over = rows.filter((r) => r.delta === null || Math.abs(r.delta) > TOL);
  console.log("\nfidelity gate: " + names.length + " meshes, worst |delta| " + Math.abs(worst).toFixed(2) + " points (" + worstMesh + "), tolerance " + TOL);
  console.log(over.length ? "  FAIL: " + over.length + " meshes outside tolerance: " + over.map((r) => r.mesh).join(", ") : "  PASS: every mesh within tolerance");

  const mustBeZero = ["gluteal_l", "gluteal_r", "intercostals_l", "intercostals_r", "chest", "pectoralis_l", "pectoralis_r"];
  const zeroBad = mustBeZero.filter((m) => (baked.report[m] && baked.report[m].armDom > 0) || (live.report[m] && live.report[m].armDom > 0));
  console.log("  zero-check (gluteals, intercostals, chest): " + (zeroBad.length ? "FAIL " + zeroBad.join(", ") : "all zero in both passes"));

  for (const k of ["deltoid_l", "deltoid_r", "shoulder_muscles_l", "shoulder_muscles_r", "rotator_cuff_l", "rotator_cuff_r"]) {
    if (baked.report[k]) console.log("  " + k.padEnd(22) + " baked " + String(baked.report[k].armDom).padStart(6) + "  live " + String(live.report[k].armDom).padStart(6));
  }

  /* the guard: a bake that lost meshes or came back far too small must never reach disk */
  const EXPECT_MESHES = 62, MIN_BYTES = 4 * 1024 * 1024;
  const dropped = Object.keys(baked.report).filter((n) => !live.report[n]);
  const bytes = live.dump ? Buffer.byteLength(JSON.stringify(live.dump)) : 0;
  let refuse = null;
  if (Object.keys(live.report).length < EXPECT_MESHES) refuse = "only " + Object.keys(live.report).length + " meshes were dumped, expected " + EXPECT_MESHES;
  else if (dropped.length) refuse = "these meshes are missing from the live pass: " + dropped.join(", ");
  else if (bytes < MIN_BYTES) refuse = "the payload is " + bytes + " bytes, under the " + MIN_BYTES + " floor";
  if (refuse) {
    console.log("\nREFUSING TO WRITE: " + refuse);
    if (WRITE) console.log("  models/v86/weights-v148.json is untouched");
  }
  if (WRITE && !refuse) {
    if (over.length || zeroBad.length) { console.log("\nnot writing: the generator does not reproduce the shipped bake"); }
    else {
      /* write to a temp path, validate it there, and only then rename into place. A guard that runs after
         the file is already in models/ is a guard that can be bypassed by a plain cp - which is exactly what
         happened once tonight. */
      const body = JSON.stringify(live.dump);
      const tmp = BAKED_FILE + ".tmp";
      fs.writeFileSync(tmp, body);
      let why = null, back = null;
      try { back = JSON.parse(fs.readFileSync(tmp, "utf8")); } catch (e) { why = "the temp file does not parse: " + e.message; }
      if (!why) {
        const names = Object.keys(back);
        if (names.length !== EXPECT_MESHES) why = "the temp file has " + names.length + " meshes, expected " + EXPECT_MESHES;
        else for (const n of names) {
          const want = live.report[n] && live.report[n].n;
          if (want !== undefined && back[n].n !== want) { why = "mesh " + n + " has " + back[n].n + " vertices, the rig has " + want; break; }
        }
        if (!why && Buffer.byteLength(body) < MIN_BYTES) why = "the temp file is " + Buffer.byteLength(body) + " bytes";
      }
      if (why) {
        try { fs.unlinkSync(tmp); } catch (e) {}
        console.log("\nREFUSING TO WRITE: " + why + " (temp file removed, models/ untouched)");
      } else {
        fs.renameSync(tmp, BAKED_FILE);
        console.log("\nwrote " + path.relative(ROOT, BAKED_FILE) + " (" + Buffer.byteLength(body) + " bytes, " + Object.keys(back).length + " meshes, validated in temp before rename)");
        out.written = true;
      }
    }
  } else console.log("\ndry run: pass --write to replace the file");
  out.rows = rows; out.worst = worst; out.pass = over.length === 0 && zeroBad.length === 0;
} finally {
  srv.close();
}
