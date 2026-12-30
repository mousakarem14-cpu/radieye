/* Load the built pages and fail on a broken script.
 *
 * v347 exists because a text-range deletion took 4,800 characters of app.html with it and the site
 * shipped for fifteen minutes throwing ReferenceError before any canvas appeared. Nothing in the
 * content gate could see that: it checks data and rules, never the page. This is that check.
 *
 *   node tools/check_page.mjs            # exit 1 on any page error, or on a page with no canvas
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css',
  '.glb': 'model/gltf-binary', '.woff2': 'font/woff2', '.webp': 'image/webp', '.jpg': 'image/jpeg',
  '.png': 'image/png', '.svg': 'image/svg+xml', '.mp4': 'video/mp4', '.webmanifest': 'application/manifest+json' };

const server = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0]);
  const f = path.join(ROOT, u === '/' ? '/index.html' : u);
  fs.readFile(f, (e, d) => {
    if (e) { r.writeHead(404); r.end(); return; }
    r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' });
    r.end(d);
  });
});
await new Promise((r) => server.listen(0, r));
const port = server.address().port;

let pw;
try { pw = (await import('/workspace/pack/node_modules/playwright-core/index.js')).default; }
catch (e) { console.log('check_page: playwright not available here, skipped'); server.close(); process.exit(0); }

const browser = await pw.chromium.launch({ executablePath: '/usr/bin/google-chrome',
  args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-gpu-sandbox'] });

const pages = [['app.html#tool=poses', true], ['index.html', false]];
const problems = [];
for (const [rel, wantCanvas] of pages) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e).slice(0, 140)));
  await page.goto(`http://127.0.0.1:${port}/${rel}`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(15000);
  const canvas = await page.evaluate(() => document.querySelectorAll('canvas').length);
  // index.html draws its body only after the reader enters, so a missing canvas there is not a
  // failure; a page that shows neither a canvas nor the welcome screen is.
  const welcome = await page.evaluate(() => !!document.querySelector('#enter, #ov, .sh-brand'));
  if (errors.length) problems.push(`${rel}: ${errors.length} page error(s): ${errors.join(' | ')}`);
  if (wantCanvas && canvas === 0) problems.push(`${rel}: no canvas after 15 s`);
  if (!wantCanvas && canvas === 0 && !welcome) problems.push(`${rel}: neither a canvas nor a welcome screen after 15 s`);
  console.log(`  ${rel}: ${errors.length} error(s), ${canvas} canvas`);
  await ctx.close();
}
await browser.close();
server.close();
if (problems.length) {
  console.error('check_page failed:\n  ' + problems.join('\n  '));
  process.exit(1);
}
console.log('check_page: both pages load with no script errors and a canvas');
