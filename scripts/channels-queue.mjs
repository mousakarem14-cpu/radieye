#!/usr/bin/env node
/* Print the review queue in one screen: what is waiting, and why, grouped by reason.
 *   node scripts/channels-queue.mjs            summary
 *   node scripts/channels-queue.mjs --all      every item
 *   QUEUE_PATH=../radieye-review-queue.json node scripts/channels-queue.mjs
 */
import fs from "node:fs";
import path from "node:path";
/* v199: the queue lives beside the repo, outside the deployed tree, the same default as sync-channels.mjs.
   A path inside the repo is refused here too, so the old content/pending.json cannot come back by accident. */
const REPO_ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const QUEUE = process.env.QUEUE_PATH || path.join(REPO_ROOT, "..", "radieye-review-queue.json");
if (path.resolve(QUEUE).startsWith(REPO_ROOT + path.sep)) {
  console.error("channels-queue: " + QUEUE + " is inside the published tree. The review queue must live outside " + REPO_ROOT + "; set QUEUE_PATH.");
  process.exit(1);
}
if (!fs.existsSync(QUEUE)) { console.log("No queue yet at " + QUEUE + "."); process.exit(0); }
let q;
try { q = JSON.parse(fs.readFileSync(QUEUE, "utf8")); } catch (e) { console.error("queue is not JSON: " + e.message); process.exit(1); }
const items = Array.isArray(q.items) ? q.items : [];
if (!items.length) { console.log("Queue is empty."); process.exit(0); }
const by = {};
items.forEach((x) => { const k = x.reason || "(no reason)"; (by[k] = by[k] || []).push(x); });
console.log("Review queue: " + items.length + " item(s), updated " + (q.updatedAt || "unknown") + "\n");
Object.keys(by).sort((a, b) => by[b].length - by[a].length).forEach((k) => {
  console.log("  " + String(by[k].length).padStart(3) + "  " + k);
  const show = process.argv.includes("--all") ? by[k] : by[k].slice(-3);
  show.forEach((x) => console.log("         " + (x.date || "?") + "  " + x.kind + "  " + String(x.title || "").slice(0, 70) + "  " + x.url));
});
console.log("\nNothing here is on the site. To publish one, move it by hand into content/feed.json as an approved item; to drop it, delete the entry.");
