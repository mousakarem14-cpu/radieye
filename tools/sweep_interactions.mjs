// Interaction sweep v2: one shared enumeration in the page, keyed elements, real taps,
// a fixed on-screen label for the video, and per-element freeze instrumentation.
//
//   node tools/sweep_interactions.mjs --url URL --screen map|viewer|organ|section \
//        --start 0 --limit 40 --out results.jsonl [--video DIR]
//
// Per element it records: console errors, uncaught exceptions, unhandled rejections,
// failed requests, long tasks over 200 ms, and the longest gap with no frame produced.
import { spawn } from 'node:child_process';
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';

const args = process.argv.slice(2);
const get = (n, d) => { const i = args.indexOf('--' + n); return i >= 0 ? args[i + 1] : d; };
const url = get('url');
const screenName = get('screen', 'map');
const start = parseInt(get('start', '0'), 10);
const limit = parseInt(get('limit', '40'), 10);
const out = get('out', '/workspace/sweep/results.jsonl');
const videoDir = get('video', null);
const cpu = parseFloat(get('cpu', '4'));
const width = parseInt(get('width', '390'), 10), height = parseInt(get('height', '844'), 10);
const menuRe = { map: null, viewer: /3D anatomy/i, organ: null, section: null }[screenName];
if (menuRe === undefined) { console.error('unknown screen ' + screenName); process.exit(2); }
fs.mkdirSync(path.dirname(out), { recursive: true });
const say = (...a) => console.log(a.join(' '));
const port = 8700 + Math.floor(Math.random() * 200);
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'cdpsw2-'));
const chrome = spawn('/usr/bin/google-chrome', ['--headless=new', '--remote-debugging-port=' + port, '--user-data-dir=' + profile,
  '--no-sandbox', '--disable-dev-shm-usage', '--hide-scrollbars', '--mute-audio', '--use-gl=angle', '--use-angle=swiftshader',
  '--enable-unsafe-swiftshader', '--enable-precise-memory-info', '--js-flags=--max-old-space-size=512',
  `--window-size=${width},${height}`, 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let ws, nextId = 1, S = null; const pending = new Map();
let consoleErrs = [], exceptions = [], netFails = [], frameNo = 0;

const PAGE = `
(() => {
  const SEL = 'button, a[href], [role=button], input[type=checkbox], input[type=radio], input[type=range], select';
  const activeLayer = () => [...document.querySelectorAll('.layer')].filter((l) => l.classList.contains('active'))[0] || document.body;
  const visible = (el) => { const b = el.getBoundingClientRect(); if (b.width < 4 || b.height < 4 || el.disabled) return false;
    const cs = getComputedStyle(el); return cs.visibility !== 'hidden' && cs.display !== 'none' && cs.opacity !== '0'; };
  const baseKey = (el) => [el.tagName.toLowerCase(), el.getAttribute('type') || '', el.id || '',
    String(el.getAttribute('class') || '').slice(0, 40),
    ((el.getAttribute('aria-label') || el.textContent || el.value || '').trim().replace(/\\s+/g, ' ').slice(0, 48)),
    el.getAttribute('href') || ''].join('|');
  /* v109: identity is the element's own position in the active layer's DOM, written onto it as
     data-sw. Two elements with the same tag, class and text (the organ paths on the map, for one)
     used to share a key built from that text, so a lookup by key could resolve the wrong one and an
     overlapping region was reported as untestable instead of being tapped. */
  const walk = () => { const all = [...activeLayer().querySelectorAll(SEL)];
    all.forEach((el, i) => { if (el.getAttribute('data-sw') !== String(i)) el.setAttribute('data-sw', String(i)); });
    return all.map((el, i) => ({ el, key: 'sw' + i,
      label: ((el.getAttribute('aria-label') || el.textContent || el.value || '').trim().replace(/\\s+/g, ' ').slice(0, 46)) })).filter((x) => visible(x.el)); };
  const byKey = (key) => { if (!/^sw\\d+$/.test(String(key))) return null;
    const el = activeLayer().querySelector('[data-sw="' + String(key).slice(2) + '"]'); return el && visible(el) ? el : null; };
  const G = window.__sw = { longTasks: [], maxGap: 0, frames: 0, last: performance.now(),
    reset() { this.longTasks.length = 0; this.maxGap = 0; this.last = performance.now(); } };
  try { new PerformanceObserver((l) => l.getEntries().forEach((e) => G.longTasks.push(Math.round(e.duration)))).observe({ entryTypes: ['longtask'] }); } catch (e) {}
  const loop = (t) => { const g = t - G.last; if (g > G.maxGap) G.maxGap = Math.round(g); G.last = t; G.frames++; requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
  window.addEventListener('error', (e) => { G.err = String((e && e.message) || 'error').slice(0, 160); });
  window.addEventListener('unhandledrejection', (e) => { G.rej = String((e && e.reason && (e.reason.message || e.reason)) || 'rejection').slice(0, 160); });
  window.__sweepList = () => walk().map((x, i) => ({ i, key: x.key, label: x.label, tag: x.el.tagName.toLowerCase(), href: x.el.getAttribute('href') || '' }));
  window.__sweepScroll = (key) => { const el = byKey(key); if (!el) return 0; el.scrollIntoView({ block: 'center' }); return 1; };
  /* v109: find a point where the element is actually the topmost thing, instead of giving up when
     its centre is covered. Overlapping SVG organ regions on the map are concave, so the search walks
     a grid over the element's box and keeps the first sample that hits it. */
  window.__sweepPoint = (key) => { const el = byKey(key); if (!el) return null;
    const b = el.getBoundingClientRect(); if (b.width < 4 || b.height < 4) return null;
    const ok = (x, y) => { const t = document.elementFromPoint(x, y); return t && (t === el || el.contains(t)) ? t : null; };
    const cx = b.left + b.width / 2, cy = b.top + b.height / 2;
    let hit = ok(cx, cy), x = cx, y = cy;
    if (!hit) {
      for (const fy of [0.5, 0.35, 0.65, 0.2, 0.8]) for (const fx of [0.5, 0.3, 0.7, 0.15, 0.85]) {
        const px = b.left + b.width * fx, py = b.top + b.height * fy;
        const t = ok(px, py); if (t) { hit = t; x = px; y = py; break; }
      }
    }
    if (!hit) { /* last resort: the element's own geometry point, still inside the viewport */
      const pts = typeof el.getPointAtLength === 'function' ? (() => { try { const L = el.getTotalLength(); const p = el.getPointAtLength(L / 2); const m = el.getScreenCTM(); if (m) { const sp = new DOMPoint(p.x, p.y).matrixTransform(m); return [sp.x, sp.y]; } } catch (e) {} return null; })() : null;
      if (pts) { const t = ok(pts[0], pts[1]); if (t) { hit = t; x = pts[0]; y = pts[1]; } }
    }
    const t = hit || document.elementFromPoint(x, y);
    return { x, y, hit: !!hit, top: t ? t.tagName + '.' + String(t.getAttribute && t.getAttribute('class') || '').slice(0, 20) : 'none',
      rect: [Math.round(b.left), Math.round(b.top), Math.round(b.width), Math.round(b.height)] }; };
  /* A scripted click is the honest fallback for a region that is genuinely under another one: it
     still runs the element's own handler. SVG elements have no .click(), so the event is dispatched. */
  window.__sweepClick = (key) => { const el = byKey(key); if (!el) return 0;
    try { if (typeof el.click === 'function') el.click(); else el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window })); return 1; }
    catch (e) { return 0; } };
  window.__sweepLabel = (text) => { let d = document.getElementById('__sweepLabel');
    if (!d) { d = document.createElement('div'); d.id = '__sweepLabel';
      d.style.cssText = 'position:fixed;left:0;right:0;bottom:0;z-index:2147483647;pointer-events:none;background:rgba(0,0,0,.82);color:#7ff;font:600 11px/1.45 ui-monospace,monospace;padding:5px 7px;white-space:pre-wrap;max-height:46px;overflow:hidden';
      document.documentElement.appendChild(d); }
    d.textContent = text; return 1; };
  window.__sweepReveal = (key) => { const tabs = [...activeLayer().querySelectorAll('button')].filter((b) => /^(Layers|Poses|Imaging|DICOM|Review due|Progress|Learning Lab|Organs|Muscles|Vessels|Nerves|Skeleton|Skin|System|Open sheet)$/.test((b.textContent || '').trim()));
    for (const t of tabs) { t.click(); if (walk().some((x) => x.key === key)) return (t.textContent || '').trim(); }
    return null; };
  window.__sweepState = () => ({ layer: (activeLayer().id || 'body'), sheets: document.querySelectorAll('.msheet').length });
  window.__sweepClear = () => { document.querySelectorAll('.msheet').forEach((m) => m.remove()); return 1; };
})();`;

async function getJSON(p) { for (let i = 0; i < 200; i++) { try { const r = await fetch(`http://127.0.0.1:${port}${p}`); if (r.ok) return await r.json(); } catch {} await sleep(100); } throw new Error('devtools'); }
function send(m, p = {}, s) { const id = nextId++; ws.send(JSON.stringify({ id, method: m, params: p, ...(s ? { sessionId: s } : {}) })); return new Promise((res, rej) => { pending.set(id, { res, rej }); setTimeout(() => { if (pending.has(id)) { pending.delete(id); rej(new Error('timeout ' + m)); } }, 30000); }); }
async function ev(expr) { const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true, userGesture: true }, S); if (r.exceptionDetails) return { __err: (r.exceptionDetails.exception && r.exceptionDetails.exception.description) || r.exceptionDetails.text }; return r.result && r.result.value; }
async function timed(expr) { const t = Date.now(); const v = await ev(expr); return { ms: Date.now() - t, v }; }
async function tapAt(x, y) { await send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 }, S); await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 }, S); }
async function tapSel(expr) { const r = await ev(`(function(){var e=${expr}; if(!e) return null; e.scrollIntoView({block:'center'}); var b=e.getBoundingClientRect(); return {x:b.left+b.width/2,y:b.top+b.height/2,w:b.width};})()`); if (!r || r.__err || !r.w) return false; await tapAt(r.x, r.y); return true; }

async function boot() {
  await send('Page.navigate', { url }, S);
  await sleep(3200);
  await ev(`(function(){var i=document.getElementById('intro'); var e=document.getElementById('enter'); if(i&&i.classList.contains('active')&&e) e.click(); return 1;})()`);
  await sleep(1400);
  if (!menuRe) return true;
  await tapSel(`[...document.querySelectorAll('#open-menu')].find(function(x){return x.getBoundingClientRect().width>0})`);
  await sleep(650);
  const ok = await tapSel(`[...document.querySelectorAll('.mpanel button')].find(function(b){return ${menuRe}.test(b.textContent||'')})`);
  if (screenName === 'viewer') {
    for (let i = 0; i < 30; i++) { await sleep(500); const st = await ev(`(document.getElementById('viewer-status')||{}).textContent||''`); if (st && !/loading/i.test(st)) break; }
  } else await sleep(1200);
  return ok;
}

try {
  const v = await getJSON('/json/version');
  ws = new WebSocket(v.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.id && pending.has(m.id)) { const { res, rej } = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(JSON.stringify(m.error))) : res(m.result); return; }
    if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') consoleErrs.push(((m.params.args || []).map((a) => a.value !== undefined ? String(a.value) : a.description).join(' ')).slice(0, 180));
    if (m.method === 'Runtime.exceptionThrown') { const d = m.params.exceptionDetails || {}; exceptions.push((((d.exception && (d.exception.description || d.exception.value)) || d.text || '')).slice(0, 220)); }
    if (m.method === 'Network.loadingFailed') netFails.push(((m.params.errorText || '') + ' ' + (m.params.type || '')).slice(0, 100));
    if (m.method === 'Page.screencastFrame') {
      if (videoDir) { frameNo++; const t = m.params.metadata.timestamp;
        try { fs.writeFileSync(path.join(videoDir, 'f' + String(frameNo).padStart(6, '0') + '.jpg'), Buffer.from(m.params.data, 'base64'));
          fs.writeFileSync(path.join(videoDir, 'ts.txt'), frameNo + ' ' + t.toFixed(3) + '\n', { flag: 'a' }); } catch {} }
      send('Page.screencastFrameAck', { sessionId: m.params.sessionId }, S).catch(() => {});
    }
  };
  const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
  const at = await send('Target.attachToTarget', { targetId, flatten: true }); S = at.sessionId;
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: true }, S);
  await send('Emulation.setCPUThrottlingRate', { rate: cpu }, S);
  await send('Runtime.enable', {}, S); await send('Page.enable', {}, S); await send('Network.enable', {}, S);
  await send('Page.addScriptToEvaluateOnNewDocument', { source: PAGE }, S);
  if (videoDir) { fs.mkdirSync(videoDir, { recursive: true }); await send('Page.startScreencast', { format: 'jpeg', quality: 55, maxWidth: width, maxHeight: height, everyNthFrame: 1 }, S); }
  await boot();
  let list = await ev(`window.__sweepList()`);
  if (!list || list.__err) throw new Error('enumeration failed ' + JSON.stringify(list));
  say('screen=' + screenName + ' clickables=' + list.length + ' start=' + start + ' limit=' + limit);
  const record = (o) => { fs.appendFileSync(out, JSON.stringify(o) + '\n'); say([o.result, o.screen, o.index, o.element, o.reason || ''].join('\t')); };
  for (let k = start; k < Math.min(list.length, start + limit); k++) {
    const item = list[k];
    // fresh load when the screen changed; otherwise keep the page so the sweep stays fast
    /* v116: the screen name and the layer id are not the same string: the organ screen lives in the
       map layer. Comparing them directly reloaded the page for every single element. */
    const wantLayer = ({ organ: 'map', section: 'section', map: 'map', viewer: 'viewer' })[screenName] || screenName;
    const st0 = await ev(`window.__sweepState()`);
    if (!st0 || st0.__err || st0.layer !== wantLayer || st0.sheets > 0) await boot();
    const now = await ev(`window.__sweepList()`);
    /* v116: the key is the element's DOM position, so a navigation or a sheet opening can shift it.
       When the key is missing, reload the screen and then fall back to the element's own tag and
       label before calling it untestable: otherwise one aborted navigation reports the next forty
       controls as missing, which is a harness fault, not a site result. */
    const label = `${item.tag} "${item.label}"`;
    const byLabel = (l) => (l && !l.__err ? (l.find((e) => e.key === item.key) || l.find((e) => e.label === item.label && e.tag === item.tag)) : null);
    let cur = byLabel(now);
    if (!cur) {
      await boot();
      cur = byLabel(await ev(`window.__sweepList()`));
      if (cur) say('re-found after reload ' + item.label + ' as ' + cur.key);
    }
    if (!cur) {
      const revealed = await ev(`window.__sweepReveal(${JSON.stringify(item.key)})`);
      const after = revealed ? await ev(`window.__sweepList()`) : null;
      const found = byLabel(after);
      if (!found) { record({ screen: screenName, index: k, element: label, result: 'untestable', reason: 'not present after a fresh load, and not revealed by any panel tab' }); continue; }
      cur = found;
      say('revealed ' + item.label + ' via ' + revealed);
    }
    const origin = new URL(url).origin;
    if (/^https?:/i.test(cur.href) && !cur.href.startsWith(origin)) { record({ screen: screenName, index: k, element: label, result: 'untestable', reason: 'external link, would leave the site: ' + cur.href.slice(0, 70) }); continue; }
    consoleErrs = []; exceptions = []; netFails = [];
    await ev(`window.__sweepLabel(${JSON.stringify(`${screenName} · ${k + 1}/${list.length} · ${item.tag}: ${item.label.slice(0, 40)}`)}); window.__sw.reset(); 1`);
    await sleep(250);
    await ev(`window.__sweepScroll(${JSON.stringify(cur.key)})`);
    await sleep(300);
    let pt = await ev(`window.__sweepPoint(${JSON.stringify(cur.key)})`);
    let via = 'tap';
    if (!pt || pt.__err) { record({ screen: screenName, index: k, element: label, result: 'untestable', reason: 'no geometry' }); continue; }
    if (!pt.hit) { const ok = await ev(`window.__sweepClick(${JSON.stringify(cur.key)})`); if (ok !== 1) { record({ screen: screenName, index: k, element: label, result: 'untestable', reason: 'covered by ' + pt.top }); continue; } via = 'script-click'; }
    else await tapAt(pt.x, pt.y);
    const lat = await timed(`1+1`);
    await sleep(lat.ms > 1500 ? 2500 : 750);
    const m = await ev(`({long:(window.__sw.longTasks||[]), gap:(window.__sw.maxGap||0), err:window.__sw.err||null, rej:window.__sw.rej||null})`);
    const st = await ev(`window.__sweepState()`);
    const longMax = m && m.long ? Math.max(0, ...m.long) : 0;
    const fails = [];
    if (lat.ms > 1500) fails.push('main thread blocked ' + lat.ms + ' ms');
    if (m && m.gap > 1000) fails.push('no frame for ' + m.gap + ' ms');
    if (longMax > 200) fails.push('long task ' + longMax + ' ms');
    if (exceptions.length) fails.push('exception: ' + exceptions[0]);
    if (m && m.err) fails.push('window error: ' + m.err);
    if (m && m.rej) fails.push('unhandled rejection: ' + m.rej);
    if (consoleErrs.length) fails.push('console.error: ' + consoleErrs[0]);
    if (netFails.length) fails.push('failed request: ' + netFails[0]);
    let result = fails.some((f) => /blocked|no frame/.test(f)) ? 'FREEZE' : fails.length ? 'error' : 'ok';
    if (via === 'script-click') result += '+script';
    record({ screen: screenName, index: k, element: label, result, via, evalMs: lat.ms, frameGap: m ? m.gap : null, longTaskMax: longMax, layerAfter: st ? st.layer : null, reason: fails.join(' | ') });
  }
  say('DONE ' + start + '..' + Math.min(list.length, start + limit) + ' of ' + list.length);
} catch (e) { say('ERROR ' + String(e && e.stack || e)); }
finally { try { chrome.kill('SIGKILL'); } catch {} await sleep(200); try { fs.rmSync(profile, { recursive: true, force: true }); } catch {} }
