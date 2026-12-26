// RadiEye smoke tests: run before every release.
// Usage:   node tools/e2e_smoke.mjs http://localhost:8000/
//          node tools/e2e_smoke.mjs http://localhost:8000/ --offline   (also checks the app with the network cut)
// Needs Playwright:  npm i -D playwright && npx playwright install chromium
// (Set PLAYWRIGHT_PATH to a folder that contains a Playwright install if it is not on the default path.)
import { createRequire } from "module";
const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = await import("playwright")); }
catch {
  try { ({ chromium } = require(process.env.PLAYWRIGHT_PATH || "playwright")); }
  catch { console.error("Playwright not found: npm i -D playwright && npx playwright install chromium"); process.exit(2); }
}

const base = (process.argv[2] || "http://localhost:8000/").replace(/\/?$/, "/");
const offline = process.argv.includes("--offline");
const results = [];
const check = (name, ok, detail = "") => { results.push({ name, ok }); console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? "  — " + detail : ""}`); };
const VIEWER_READY_RE = /Drag to rotate|اسحب للتدوير/i;
const VIEWER_SETTLED_RE = /Drag to rotate|اسحب للتدوير|could not|تعذر|not available|غير متاح|reset the 3D/i;
const wait3d = (page) => page.waitForFunction(() => /Drag to rotate|اسحب للتدوير|could not|تعذر|not available|غير متاح|reset the 3D/i.test((document.getElementById("viewer-status") || {}).textContent || ""), null, { timeout: 300000 });
const pageErrors = [];

async function openApp(page) {
  await page.goto(base + "index.html", { waitUntil: "load" });
  await page.waitForFunction(() => { const s = document.getElementById("w3d-status"); return !s || s.classList.contains("hide") || s.classList.contains("err"); }, null, { timeout: 300000 });
  await page.click("#enter");
  await page.waitForTimeout(900);
}
async function tapOrgan(page, label) {
  // Organs overlap on the map, so look for any point of this one that is on top, not only its centre.
  const hit = await page.evaluate((l) => { const el = document.querySelector(`[data-organ="${l}"]`); if (!el) return null; const r = el.getBoundingClientRect(); for (const fy of [0.5, 0.7, 0.3, 0.85, 0.15]) for (const fx of [0.5, 0.7, 0.3, 0.85, 0.15]) { const x = r.left + r.width * fx, y = r.top + r.height * fy; const t = document.elementFromPoint(x, y); if (t && t.closest && t.closest(`[data-organ="${l}"]`)) return { x, y, ok: true }; } return null; }, label);
  if (!hit || !hit.ok) return false;
  await page.mouse.click(hit.x, hit.y); await page.waitForTimeout(900); return true;
}
// The sheet title and labels are translated (v180), so check which organ is open by id, not by text.
const openOrganId = (page) => page.evaluate(() => { const c = window.RADIEYE_CUR_ORGAN; return typeof c === "string" ? c : (c && c.id) || ""; });
const layers = (page) => page.evaluate(() => [...document.querySelectorAll(".layer.active")].map((e) => e.id).join(","));

async function onlineChecks(browser) {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  page.setDefaultTimeout(300000);
  page.on("pageerror", (e) => pageErrors.push(e.message));
  await openApp(page);
  check("app opens and the Enter button works", await page.isVisible("#sh-menu-btn"));
  const tapped = await tapOrgan(page, "heart");
  check("tap the heart on the map opens its sheet", tapped && (await openOrganId(page)) === "heart", `tapped=${tapped} open=${await openOrganId(page)}`);
  check("beam table: PA is seen from the front (regression guard)", /pa: \{ yaw: 0,/.test(require("fs").readFileSync(new URL("../index.html", import.meta.url), "utf8")));
  check("organ sheet shows the content status", await page.evaluate(() => { const n = document.getElementById("o-content-status"); return !!(n && /^(Content status|حالة المحتوى)/.test(n.textContent.trim())); }));
  await page.close();

  const quiz = await browser.newPage({ viewport: { width: 390, height: 844 } }); quiz.setDefaultTimeout(300000);
  await openApp(quiz);
  await tapOrgan(quiz, "brain");
  const twoQ = await quiz.evaluate(() => { const o = (window.RADIEYE_ORGANS || []).find((x) => x.id === "brain"); return !!(o && o.q && o.q2 && o.q2.text && o.q2.text !== o.q.text); });
  check("brain has two different questions in the data (main + bonus)", twoQ);
  const bonusShown = await quiz.evaluate(() => { const b = document.getElementById("o-quiz2"); return !!(b && !b.classList.contains("hide") && b.querySelector("summary")); });
  check("the bonus question panel appears in the organ sheet", bonusShown);
  await quiz.close();

  const td = await browser.newPage({ viewport: { width: 390, height: 844 } }); td.setDefaultTimeout(300000);
  await openApp(td);
  await tapOrgan(td, "heart");
  await td.locator("#o-show3d").click({ force: true });
  await wait3d(td);
  check("3D view loads the model", VIEWER_READY_RE.test(await td.textContent("#viewer-status")));
  await td.waitForTimeout(1200);
  await td.locator("#sel-open").click({ force: true }); await td.waitForTimeout(1000);
  check("Open sheet works with a real tap inside the 3D view", (await layers(td)).includes("organ"), await layers(td));
  const organOpacity = await td.evaluate(() => { const o = document.getElementById("organ"); return o ? getComputedStyle(o).opacity : "missing"; });
  check("the organ screen is fully visible after Open sheet (opacity 1)", organOpacity === "1", "opacity " + organOpacity);
  await td.close();

  const lab = await browser.newPage({ viewport: { width: 390, height: 844 } }); lab.setDefaultTimeout(300000);
  await openApp(lab);
  await lab.evaluate(() => window.RADIEYE_MENU()); await lab.waitForTimeout(500);
  await lab.locator('.mpanel [data-menu="positioning"]').click({ force: true }); await lab.waitForTimeout(800);
  await lab.locator(".item", { has: lab.locator('[data-lab="pa"]') }).first().locator(".head").first().click({ force: true }); await lab.waitForTimeout(700);
  await lab.locator('[data-lab="pa"]').first().click({ force: true });
  await lab.waitForFunction(() => !document.getElementById("proj-lab").classList.contains("hide"), null, { timeout: 300000 });
  check("projection lab opens for PA", /PA/.test(await lab.textContent("#proj-lab-title")));
  await lab.locator("#proj-lab-close").click({ force: true }); await lab.waitForTimeout(500);
  check("projection lab closes with a real tap", await lab.evaluate(() => document.getElementById("proj-lab").classList.contains("hide")));
  await lab.close();

  const src = await browser.newPage({ viewport: { width: 390, height: 844 } }); src.setDefaultTimeout(300000);
  await openApp(src);
  await src.evaluate(() => window.RADIEYE_MENU()); await src.waitForTimeout(500);
  await src.locator('.mpanel [data-menu="rights"]').click({ force: true });
  await src.waitForURL(/rights\.html$/, { timeout: 30000 });
  check("the menu opens the one rights page", /rights\.html$/.test(src.url()));
  await src.waitForFunction(() => document.querySelectorAll("#hers-list .r-row").length > 0, null, { timeout: 60000 });
  check("the rights page renders its lists from the data files", (await src.locator(".r-row").count()) > 50);
  await src.close();

  /* v102: the surfaces the v99-v101 work added, which this file did not cover: the blend, the
     density probe, and the Articles section with its filter and its embeds. */
  const v101 = await browser.newPage({ viewport: { width: 1400, height: 900 } });
  v101.setDefaultTimeout(300000);
  v101.on("pageerror", (e) => pageErrors.push(e.message));
  await openApp(v101);
  await v101.evaluate(() => { window.RADIEYE_OPEN_SECTION && window.RADIEYE_OPEN_SECTION("viewer"); });
  await v101.waitForFunction(() => /Drag to rotate|اسحب للتدوير|could not|تعذر|not available|غير متاح|reset the 3D/i.test((document.getElementById("viewer-status") || {}).textContent || ""), null, { timeout: 300000 });
  await v101.evaluate(() => { const b = document.querySelector('[data-tab="img"]'); if (b) b.click(); });
  await v101.waitForTimeout(600);
  const projOk = await v101.evaluate(() => {
    const axial = document.querySelector('#proj-list [data-proj="axial"]');
    if (axial) axial.click();
    return !!axial;
  });
  check("the Imaging tab lists the AP axial C-spine projection", projOk);
  await v101.waitForFunction(() => { try { return window.viewer && window.viewer.blendState() === "ok"; } catch (e) { return false; } }, null, { timeout: 300000 });
  await v101.waitForTimeout(4000);

  const blendUi = await v101.evaluate(() => {
    const r = document.getElementById("blend-r");
    if (!r) return null;
    r.value = "50"; r.dispatchEvent(new Event("input", { bubbles: true }));
    return { disabled: r.disabled, label: (document.getElementById("blend-v") || {}).textContent };
  });
  check("the blend slider is enabled with a plate and reads 50% after a drag", !!blendUi && !blendUi.disabled && /50/.test(blendUi.label || ""), JSON.stringify(blendUi));
  // A large jump eases over several frames, so wait for it to land before reading.
  await v101.waitForFunction(() => Math.abs(window.viewer.getBlend() - 0.5) < 0.06, null, { timeout: 60000 }).catch(() => {});
  check("the blend actually moved the render", await v101.evaluate(() => Math.abs(window.viewer.getBlend() - 0.5) < 0.06), String(await v101.evaluate(() => window.viewer.getBlend())));

  await v101.evaluate(() => { const b = document.getElementById("probe-btn"); if (b) b.click(); });
  const probeRows = await v101.evaluate(() => {
    const box = window.viewer.plateBox();
    if (!box) return -1;
    // probeClient returns the result; the on-page table is only drawn for a real tap, so tap the plate.
    return { x: box.x + box.w / 2, y: box.y + box.h * 0.42 };
  });
  if (probeRows && probeRows !== -1) { await v101.mouse.click(probeRows.x, probeRows.y); await v101.waitForTimeout(1500); }
  const rows = await v101.locator("#probe-out tbody tr").count();
  const probeInfo = await v101.evaluate(() => JSON.stringify(window.viewer.probeLast()).slice(0, 200));
  check("the density probe reports the structures a ray crosses", rows > 0, "rows: " + rows + " " + probeInfo);

  await v101.evaluate(() => { window.RADIEYE_OPEN_SECTION && window.RADIEYE_OPEN_SECTION("articles"); });
  await v101.waitForTimeout(1200);
  const list = await v101.evaluate(() => ({
    cards: document.querySelectorAll(".art-card").length,
    chips: [...document.querySelectorAll("[data-art-filter-topic]")].map((b) => b.dataset.artFilterTopic),
    credit: ([...document.querySelectorAll(".art-card .art-credit")].find((e) => e.innerText.includes("Zahraa Jamal")) || {}).innerText || ""
  }));
  check("the Articles section renders approved items", list.cards > 0, "cards: " + list.cards);
  check("the filter offers Lectures", list.chips.includes("Lectures"), list.chips.join(","));
  check("every card carries the author and source once", (list.credit.match(/Zahraa Jamal/g) || []).length === 1, list.credit);
  await v101.evaluate(() => { const b = [...document.querySelectorAll("[data-art-filter-topic]")].find((x) => x.dataset.artFilterTopic === "Lectures"); if (b) b.click(); });
  await v101.waitForTimeout(500);
  const filtered = await v101.evaluate(() => {
    const vis = [...document.querySelectorAll(".art-card")].filter((c) => !c.classList.contains("art-off"));
    return { n: vis.length, allLectures: vis.every((c) => c.dataset.artTopic === "Lectures") };
  });
  check("the Lectures filter shows only lectures", filtered.n > 0 && filtered.allLectures, "visible: " + filtered.n);
  const embed = await v101.evaluate(() => {
    const open = document.querySelector(".art-card:not(.art-off) [data-art-open]");
    if (open) open.click();
    return true;
  });
  await v101.waitForTimeout(3000);
  const iframe = await v101.evaluate(() => { const f = document.querySelector(".art-frame iframe"); return f ? f.getAttribute("src") : null; });
  check("a lecture article embeds the original video", !!iframe && /youtube-nocookie\.com\/embed\//.test(iframe), String(iframe));
  await v101.close();

  const dicom = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const dErr = []; dicom.on("pageerror", (e) => dErr.push(e.message));
  await dicom.goto(base + "dicom-viewer.html", { waitUntil: "load" });
  check("DICOM viewer loads without errors", dErr.length === 0, dErr.join("; ") || "no errors");
  await dicom.close();
}

async function offlineChecks(ctx) {
  const page = await ctx.newPage(); page.setDefaultTimeout(300000);
  await openApp(page);
  await tapOrgan(page, "heart");
  await page.locator("#o-show3d").click({ force: true });
  await wait3d(page);
  await page.waitForFunction(() => navigator.serviceWorker && navigator.serviceWorker.controller !== null, null, { timeout: 60000 }).catch(() => {});
  await page.waitForTimeout(2000);
  check("service worker is controlling the page before going offline", await page.evaluate(() => !!navigator.serviceWorker.controller));
  await ctx.setOffline(true);
  await page.reload({ waitUntil: "load" });
  await page.waitForFunction(() => document.getElementById("enter") !== null, null, { timeout: 120000 });
  check("app opens with the network off", await page.isVisible("#enter").catch(() => false));
  await page.click("#enter"); await page.waitForTimeout(900);
  check("organ map works offline", await tapOrgan(page, "heart") && (await openOrganId(page)) === "heart");
  await page.locator("#o-show3d").click({ force: true });
  await wait3d(page);
  check("3D model loads offline from the cache", VIEWER_READY_RE.test(await page.textContent("#viewer-status")), await page.textContent("#viewer-status"));
  await page.close();
  await ctx.setOffline(false);
}

const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--no-sandbox"] });
try {
  await onlineChecks(browser);
  if (offline) {
    const off = await browser.newContext({ viewport: { width: 390, height: 844 } });
    await offlineChecks(off);
    await off.close();
  }
} finally {
  await browser.close();
}
const failed = results.filter((r) => !r.ok).length;
const realErrors = pageErrors.filter((m) => !/ERR_NAME_NOT_RESOLVED|Failed to load resource/.test(m));
console.log(`\n${results.length - failed} of ${results.length} checks passed; uncaught page errors: ${realErrors.length}`);
if (realErrors.length) console.log(realErrors.slice(0, 5).join("\n"));
process.exit(failed || realErrors.length ? 1 : 0);
