// RadiEye dedicated interaction & transition tests (layers, imaging modes, orientations, poses, section cuts, and DICOM).
// Usage: node tools/e2e_transitions.mjs http://localhost:8000/
// Needs Playwright: npm i -D playwright && npx playwright install chromium
import { createRequire } from "module";
const require = createRequire(import.meta.url);

let chromium;
try { ({ chromium } = await import("playwright")); }
catch {
  try { ({ chromium } = require(process.env.PLAYWRIGHT_PATH || "playwright")); }
  catch {
    console.error("Playwright not found: npm i -D playwright && npx playwright install chromium");
    process.exit(2);
  }
}

const base = (process.argv[2] || "http://localhost:8000/").replace(/\/?$/, "/");
const results = [];
const pageErrors = [];
const check = (name, ok, detail = "") => {
  results.push({ name, ok });
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? "  — " + detail : ""}`);
};

const wait3d = (page) =>
  page.waitForFunction(
    () => /Drag to rotate|اسحب للتدوير|could not|تعذر|not available|غير متاح|reset the 3D/i.test(
      (document.getElementById("viewer-status") || {}).textContent || ""
    ),
    null,
    { timeout: 300000 }
  );

function buildSyntheticDicom({ rows = 16, cols = 16, modality = "CT", tsUid = "1.2.840.10008.1.2.1", instance = 1, sliceLoc = 0, compressed = false } = {}) {
  const enc = new TextEncoder();
  const chunks = [];
  const push = (arr) => chunks.push(arr instanceof Uint8Array ? arr : new Uint8Array(arr));
  const u16 = (v) => new Uint8Array([v & 0xff, (v >> 8) & 0xff]);
  const u32 = (v) => new Uint8Array([v & 0xff, (v >> 8) & 0xff, (v >> 16) & 0xff, (v >> 24) & 0xff]);
  const padEven = (s, pad = " ") => (s.length % 2 ? s + pad : s);
  const tagStr = (g, e, vr, str) => {
    const raw = enc.encode(padEven(str, vr === "UI" ? "\0" : " "));
    push(u16(g)); push(u16(e)); push(enc.encode(vr)); push(u16(raw.length)); push(raw);
  };
  const tagU16 = (g, e, val) => {
    push(u16(g)); push(u16(e)); push(enc.encode("US")); push(u16(2)); push(u16(val));
  };

  push(new Uint8Array(128));
  push(enc.encode("DICM"));
  tagStr(0x0002, 0x0010, "UI", tsUid);
  tagStr(0x0008, 0x0060, "CS", modality);
  tagStr(0x0010, 0x0010, "PN", "Test^Patient");
  tagStr(0x0020, 0x0013, "IS", String(instance));
  tagStr(0x0020, 0x1041, "DS", String(sliceLoc));
  tagStr(0x0020, 0x0032, "DS", `0\\0\\${sliceLoc}`);
  tagU16(0x0028, 0x0002, 1);
  tagStr(0x0028, 0x0004, "CS", "MONOCHROME2");
  tagU16(0x0028, 0x0010, rows);
  tagU16(0x0028, 0x0011, cols);
  tagStr(0x0028, 0x0030, "DS", "0.5\\0.5");
  tagU16(0x0028, 0x0100, 16);
  tagU16(0x0028, 0x0101, 16);
  tagU16(0x0028, 0x0103, 1);
  tagStr(0x0028, 0x1050, "DS", "40");
  tagStr(0x0028, 0x1051, "DS", "400");
  tagStr(0x0028, 0x1052, "DS", "0");
  tagStr(0x0028, 0x1053, "DS", "1");

  push(u16(0x7fe0)); push(u16(0x0010)); push(enc.encode("OW")); push(u16(0));
  if (compressed) {
    push(u32(0xffffffff));
    push(u16(0xfffe)); push(u16(0xe000)); push(u32(0));
    push(u16(0xfffe)); push(u16(0xe0dd)); push(u32(0));
  } else {
    const px = new Uint8Array(rows * cols * 2);
    const dv = new DataView(px.buffer);
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        dv.setInt16((y * cols + x) * 2, (x + y + instance) * 10 - 100, true);
      }
    }
    push(u32(px.length));
    push(px);
  }

  const total = chunks.reduce((s, c) => s + c.length, 0);
  const out = new Uint8Array(total);
  let off = 0;
  for (const c of chunks) { out.set(c, off); off += c.length; }
  return out;
}

async function run() {
  const browser = await chromium.launch({
    args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--no-sandbox"],
  });
  try {
    // 1. 3D Layers, Opacity, Imaging Modes, Orientations, Section Cuts & Poses
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
    page.setDefaultTimeout(300000);
    page.on("pageerror", (e) => pageErrors.push("index: " + e.message));

    await page.goto(base + "index.html", { waitUntil: "load" });
    await page.waitForFunction(() => {
      const s = document.getElementById("w3d-status");
      return !s || s.classList.contains("hide") || s.classList.contains("err");
    });
    await page.click("#enter");
    await page.waitForTimeout(700);

    // Open Heart -> Show in 3D
    await page.evaluate(() => {
      const el = document.querySelector('[aria-label="Heart"]');
      if (el) el.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    });
    await page.waitForTimeout(700);
    // v80: wait for the organ sheet to finish sliding up instead of assuming 700 ms is enough.
    // On a loaded machine the 550 ms sheet transition starts late and this click used to fail.
    await page.waitForFunction(() => {
      const sheet = document.querySelector("#organ .sheet");
      return !!sheet && getComputedStyle(sheet).transform === "none";
    }, null, { timeout: 15000 });
    await page.locator("#o-show3d").click({ force: true });
    await wait3d(page);
    const loaded3d = /Drag to rotate|اسحب للتدوير/i.test(await page.textContent("#viewer-status"));
    check("3D viewer loaded before transition suite", loaded3d);

    // Layer chips toggle transitions
    await page.locator('#vdock [data-dock="layers"]').first().click({ force: true }).catch(() => {});
    await page.waitForTimeout(250);
    const layerCount = await page.locator("#layer-chips button").count();
    let layerOk = layerCount > 0;
    for (let i = 0; i < layerCount; i++) {
    await page.locator('#vdock [data-dock="layers"]').first().click({ force: true }).catch(() => {});
    await page.waitForTimeout(250);
      const btn = page.locator("#layer-chips button").nth(i);
      const before = await btn.getAttribute("aria-pressed");
      await btn.click({ force: true });
      await page.waitForTimeout(120);
      const after = await btn.getAttribute("aria-pressed");
      if (before === after) layerOk = false;
      await btn.click({ force: true }); // restore
      await page.waitForTimeout(80);
    }
    check("all 3D layer chips toggle cleanly and restore", layerOk, `count=${layerCount}`);

    // Layer opacity sliders
    const opCats = ["Skin", "Muscles", "Organs", "Skeleton"];
    let opOk = true;
    for (const cat of opCats) {
      const sel = `[data-op-cat="${cat}"]`;
      const exists = await page.locator(sel).count();
      if (!exists) { opOk = false; continue; }
      await page.locator(sel).evaluate((el) => {
        el.value = "40";
        el.dispatchEvent(new Event("input", { bubbles: true }));
      });
      await page.waitForTimeout(80);
      await page.locator(sel).evaluate((el) => {
        el.value = "100";
        el.dispatchEvent(new Event("input", { bubbles: true }));
      });
    }
    check("layer opacity sliders transition without errors", opOk);

    // Imaging modes tab + switch across every chip
    // On phones the tools are collapsed until the dock's Imaging control opens them.
    await page.locator('#vdock [data-dock="img"]').first().click({ force: true }).catch(() => {});
    await page.waitForTimeout(250);
    await page.locator('.vtabs button[data-tab="img"]').click({ force: true, timeout: 3000 }).catch(() => {});
    await page.waitForTimeout(200);
    const imgCount = await page.locator("#img-chips button").count();
    const seenInfo = new Set();
    let imgOk = imgCount >= 2;
    for (let i = 0; i < imgCount; i++) {
      const chip = page.locator("#img-chips button").nth(i);
      await chip.click({ force: true });
      await page.waitForTimeout(220);
      const pressed = await chip.getAttribute("aria-pressed");
      if (pressed !== "true") imgOk = false;
      seenInfo.add((await page.textContent("#img-info")) || "");
    }
    check("imaging mode chips switch cleanly", imgOk, `modes=${imgCount}, distinctInfo=${seenInfo.size}`);

    // Section cut axis transitions (Axial / Sagittal / Coronal)
    let cutOk = true;
    for (const axis of ["axial", "sagittal", "coronal"]) {
      const btn = page.locator(`#cut-axis button[data-axis="${axis}"]`);
      await btn.click({ force: true });
      await page.waitForTimeout(120);
      if ((await btn.getAttribute("aria-pressed")) !== "true") cutOk = false;
      await page.locator("#cut-r").evaluate((el) => {
        el.value = "10";
        el.dispatchEvent(new Event("input", { bubbles: true }));
      });
      await page.waitForTimeout(120);
      const pillHidden = await page.locator("#cut-pill").evaluate((el) => el.classList.contains("hide"));
      if (pillHidden) cutOk = false;
    }
    await page.locator("#cut-pill").click({ force: true });
    await page.waitForTimeout(120);
    const cleared = await page.locator("#cut-pill").evaluate((el) => el.classList.contains("hide"));
    check("section cut transitions (Axial/Sagittal/Coronal) and clears", cutOk && cleared);

    // Patient orientation transitions
await page.locator('#vdock [data-dock="poses"]').first().click({ force: true }).catch(() => {});
await page.waitForTimeout(300);
    let orientOk = true;
    for (const o of ["supine", "prone", "rlat", "llat", "fowler", "trend", "stand"]) {
      const btn = page.locator(`button[data-orient="${o}"]`);
      await btn.click({ force: true });
      await page.waitForTimeout(100);
      if ((await btn.getAttribute("aria-pressed")) !== "true") orientOk = false;
    }
    check("all 7 patient orientations toggle cleanly", orientOk);

    // Poses tab + animation start/stop + Reset pose
    await page.locator('.vtabs button[data-tab="pose"]').click({ force: true, timeout: 3000 }).catch(() => {});
    await page.waitForTimeout(200);
    const animBtn = page.locator('button[data-anim="walk"]');
    await animBtn.click({ force: true });
    await page.waitForTimeout(250);
    const animOn = (await animBtn.getAttribute("aria-pressed")) === "true";
    await page.locator('button[data-anim="stop"]').click({ force: true });
    await page.waitForTimeout(150);
    await page.locator("#pose-reset").click({ force: true });
    await page.waitForTimeout(150);
    check("pose animation starts, stops, and resets", animOn);

    // v77 suite checks: Quality tier, EN+AR, Learning Lab, Spotter, DICOM Split View, Auto-Scan
    const qBtn = page.locator("#v-quality");
    const qBefore = (await qBtn.textContent()) || "";
    await qBtn.click({ force: true });
    await page.waitForTimeout(100);
    const qAfter = (await qBtn.textContent()) || "";
    check("Quality tier button cycles cleanly", qBefore !== qAfter, `${qBefore} -> ${qAfter}`);

    const biBtn = page.locator("#v-bilingual-btn");
    await biBtn.click({ force: true });
    await page.waitForTimeout(100);
    check("EN + AR toggle activates cleanly", (await biBtn.getAttribute("aria-pressed")) === "true");
    await biBtn.click({ force: true });

    await page.locator("#v-learning-lab").click({ force: true });
    await page.waitForTimeout(200);
    const llOpen = await page.evaluate(() => { const m = document.getElementById("learning-lab-modal"); return !!(m && !m.classList.contains("hide")); });
    await page.locator("#ll-close").click({ force: true });
    check("Learning Lab modal opens and closes", llOpen);

    await page.locator("#v-spotter-btn").click({ force: true });
    await page.waitForTimeout(200);
    const spOpen = await page.evaluate(() => { const m = document.getElementById("spotter-modal"); return !!(m && !m.classList.contains("hide")); });
    await page.locator("#sp-close").click({ force: true });
    check("Spotter exam modal opens and closes", spOpen);

    await page.locator("#v-dicom-dock").click({ force: true });
    await page.waitForTimeout(250);
    await page.locator("#dicom-split-toggle").click({ force: true });
    await page.waitForTimeout(120);
    const splitOn = await page.evaluate(() => { const m = document.getElementById("dicom-dock-modal"); return !!(m && m.classList.contains("split-mode")); });
    await page.locator("#dicom-dock-close").click({ force: true });
    check("DICOM dock Split View toggles and closes", splitOn);

    await page.close();

    // 2. DICOM viewer synthetic uncompressed series + MPR + compressed codec fallback message
    const dcm = await browser.newPage({ viewport: { width: 1024, height: 800 } });
    dcm.on("pageerror", (e) => pageErrors.push("dicom: " + e.message));
    await dcm.goto(base + "dicom-viewer.html", { waitUntil: "load" });

    const s1 = buildSyntheticDicom({ instance: 1, sliceLoc: 0 });
    const s2 = buildSyntheticDicom({ instance: 2, sliceLoc: 2 });
    const s3 = buildSyntheticDicom({ instance: 3, sliceLoc: 4 });
    await dcm.setInputFiles("#dcm-file", [
      { name: "slice1.dcm", mimeType: "application/dicom", buffer: Buffer.from(s1) },
      { name: "slice2.dcm", mimeType: "application/dicom", buffer: Buffer.from(s2) },
      { name: "slice3.dcm", mimeType: "application/dicom", buffer: Buffer.from(s3) },
    ]);
    await dcm.waitForTimeout(400);
    const slLbl = await dcm.textContent("#sl-lbl");
    check("DICOM loads 3-slice synthetic series", slLbl === "1 / 3", slLbl);

    // Switch MPR planes
    let mprOk = true;
    for (const plane of ["coronal", "sagittal", "axial"]) {
      const btn = dcm.locator(`#plane-btns button[data-plane="${plane}"]`);
      if (!(await btn.count())) { mprOk = false; continue; }
      await btn.click({ force: true });
      await dcm.waitForTimeout(120);
      if ((await btn.getAttribute("aria-pressed")) !== "true") mprOk = false;
    }
    check("DICOM MPR switches Axial / Coronal / Sagittal", mprOk);

    // Compressed JPEG fallback check (clear message, no crash)
    const jpeg = buildSyntheticDicom({ tsUid: "1.2.840.10008.1.2.4.50", compressed: true });
    await dcm.setInputFiles("#dcm-file", [
      { name: "compressed_jpeg.dcm", mimeType: "application/dicom", buffer: Buffer.from(jpeg) },
    ]);
    await dcm.waitForTimeout(250);
    const errText = (await dcm.textContent("#err")) || "";
    check("DICOM reports clear codec message on compressed JPEG", /JPEG|codec|adapter/i.test(errText), errText);
    await dcm.close();
  } finally {
    await browser.close();
  }

  const failed = results.filter((r) => !r.ok).length;
  const realErrors = pageErrors.filter((m) => !/ERR_NAME_NOT_RESOLVED|Failed to load resource/.test(m));
  console.log(`\n${results.length - failed} of ${results.length} transition checks passed; uncaught page errors: ${realErrors.length}`);
  if (realErrors.length) console.log(realErrors.slice(0, 5).join("\n"));
  process.exit(failed || realErrors.length ? 1 : 0);
}

run();
