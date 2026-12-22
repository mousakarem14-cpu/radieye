// Regression checks for v139. Usage: node tools/e2e_phase1.mjs http://localhost:8000/
import { chromium } from "playwright";
import { readFileSync } from "fs";
const base = (process.argv[2] || "http://localhost:8000/").replace(/\/?$/, "/");
let failed = 0;
const check = (n, ok, d = "") => { if (!ok) failed++; console.log(`${ok ? "PASS" : "FAIL"}  ${n} ${d}`); };
const sw = readFileSync(new URL("../sw.js", import.meta.url), "utf8");
const list = sw.match(/const APP_FILES = \[(.*?)\]/s)[1];
for (const f of ["perf.js", "v107-modes.js", "v108-joints.js"]) check("network first: " + f, list.includes(`"${f}"`));
const browser = await chromium.launch({ args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
async function open(width, height) {
  const page = await browser.newPage({ viewport: { width, height }, serviceWorkers: "block" });
  await page.goto(base, { waitUntil: "load" });
  await page.click("#enter", { timeout: 200000 });
  await page.waitForTimeout(1200);
  return page;
}
const d = await open(1440, 900);
const gap = await d.evaluate(() => document.querySelector("#tabbar").getBoundingClientRect().top - document.querySelector("#map .dock").getBoundingClientRect().bottom);
check("desktop dock clears the tab bar", gap >= 0, `gap=${gap}`);
const m = await open(390, 844);
const shown = await m.evaluate(() => {
  const v = document.querySelector("#viewer"), p = v.querySelector(".vpanel");
  v.classList.add("active"); p.classList.add("collapsed");
  return getComputedStyle(p).display;
});
check("collapsed sheet is hidden on a phone", shown === "none", shown);
await browser.close();
process.exit(failed ? 1 : 0);
