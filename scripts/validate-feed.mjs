#!/usr/bin/env node
/**
 * RadiEye feed.json validator.
 *
 * Runs in CI on every pull request that touches feed.json, and by hand before a
 * push. It enforces the same rules the app enforces at runtime, so a mistake is
 * caught in review instead of silently hiding an article.
 *
 * Exit 1 on the first invalid feed, listing every problem it found.
 */

import { readFileSync } from "node:fs";

const FEED_PATH = process.env.FEED_PATH || "content/feed.json";
const STATUSES = ["pending", "editorially_checked", "rejected"];
/* v101: "author permission" is the author's own work used with her permission - the YouTube
   lectures and the Telegram lessons. It is not a Creative Commons licence and must not be
   labelled "original", which means text written for RadiEye itself. */
const LICENCES = [/^cc by( \d(\.\d)?)?$/i, /^cc0( \d(\.\d)?)?$/i, /^public domain$/i, /^original$/i, /^owner's own work$/i];
const ORIGINAL = /^original$/i;
const HTTPS = /^https:\/\//i;
const DATE = /^\d{4}-\d{2}-\d{2}$/;

const problems = [];
const bad = (msg) => problems.push(msg);
const str = (v) => (typeof v === "string" ? v.trim() : "");
const isHttps = (v) => HTTPS.test(str(v));

let feed;
try {
  feed = JSON.parse(readFileSync(FEED_PATH, "utf8"));
} catch (err) {
  console.error(`FAILED: ${FEED_PATH} is not readable JSON: ${err.message}`);
  process.exit(1);
}

if (!feed || typeof feed !== "object" || Array.isArray(feed)) {
  console.error(`FAILED: ${FEED_PATH} must contain a JSON object.`);
  process.exit(1);
}

if (feed.updatedAt !== undefined && !DATE.test(str(feed.updatedAt))) {
  bad(`updatedAt must be YYYY-MM-DD (found ${JSON.stringify(feed.updatedAt)})`);
}

for (const key of ["cases", "references", "articles"]) {
  if (feed[key] !== undefined && !Array.isArray(feed[key])) bad(`${key} must be an array`);
}
if (feed.organLessons !== undefined && (typeof feed.organLessons !== "object" || Array.isArray(feed.organLessons))) {
  bad("organLessons must be an object");
}

for (const [id, url] of Object.entries(feed.organLessons || {})) {
  if (!isHttps(url)) bad(`organLessons.${id}: must be an https URL`);
}

(feed.cases || []).forEach((c, i) => {
  const at = `cases[${i}]`;
  if (!c || typeof c !== "object") return bad(`${at}: must be an object`);
  if (c.status !== undefined && !STATUSES.includes(str(c.status))) bad(`${at}: status must be one of ${STATUSES.join(", ")}`);
  if (str(c.status) === "editorially_checked") {
    if (!str(c.title)) bad(`${at}: editorially_checked case needs a title`);
    if (!str(c.finding)) bad(`${at}: editorially_checked case needs a finding`);
    if (c.src !== undefined && c.src !== "" && !isHttps(c.src)) bad(`${at}: src must be https or empty`);
    if (c.page !== undefined && c.page !== "" && !isHttps(c.page)) bad(`${at}: page must be https or empty`);
  }
});

const seen = new Set();
(feed.articles || []).forEach((a, i) => {
  const at = `articles[${i}]${a && a.title ? ` (${String(a.title).slice(0, 60)})` : ""}`;
  if (!a || typeof a !== "object") return bad(`${at}: must be an object`);
  const status = str(a.status);
  if (!STATUSES.includes(status)) bad(`${at}: status must be one of ${STATUSES.join(", ")}`);
  if (!str(a.id)) bad(`${at}: id is required`);
  else if (seen.has(str(a.id))) bad(`${at}: duplicate id ${a.id}`);
  else seen.add(str(a.id));
  if (!str(a.title)) bad(`${at}: title is required`);
  const isOriginal = ORIGINAL.test(str(a.licence));
  if (!isHttps(a.url) && !isOriginal) bad(`${at}: url must be https (an original article written for RadiEye may have none)`);
  if (!str(a.source)) bad(`${at}: source is required`);
  if (a.date !== undefined && a.date !== "" && !DATE.test(str(a.date))) bad(`${at}: date must be YYYY-MM-DD or empty`);
  if (a.retrieved !== undefined && a.retrieved !== "" && !DATE.test(str(a.retrieved))) bad(`${at}: retrieved must be YYYY-MM-DD or empty`);
  if (!LICENCES.some((re) => re.test(str(a.licence)))) {
    bad(`${at}: licence ${JSON.stringify(a.licence)} is not on the allow-list (CC BY, CC0, Public domain). Share-alike, non-commercial and no-derivatives licences are refused.`);
  }
  if (str(a.licence_url) && !isHttps(a.licence_url)) bad(`${at}: licence_url must be https`);
  if (status === "editorially_checked") {
    /* v105: summary_ar is optional. An item without Arabic publishes with its English summary;
       Arabic written for the site is held back from rendering, not required. */
    if (str(a.summary_ar) && str(a.summary_ar).length < 20) bad(`${at}: summary_ar, when present, must be a whole sentence`);
    if (!str(a.journal) && !isOriginal) bad(`${at}: an editorially_checked article needs a journal or publisher`);
    if (isOriginal && !(Array.isArray(a.body) && a.body.some((b) => b && (str(b.p) || str(b.h) || (Array.isArray(b.list) && b.list.length))))) {
      bad(`${at}: an original article needs a body of text blocks`);
    }
    if (a.is_translation !== undefined && typeof a.is_translation !== "boolean") bad(`${at}: is_translation must be true or false`);
  }
});

/* v399: topicSections carries the full page for a topic card. The renderer in app.html draws h, p
   and list blocks and nothing else, so a missing key, an entry with no sections, or a block of a
   type it does not draw would ship as a silent blank page under the title. Unknown top-level keys
   are ignored by the rest of this validator, which is why this check has to name them itself. */
if (feed.topicSections !== undefined) {
  const RENDERED = ["h", "p", "list"];
  if (!feed.topicSections || typeof feed.topicSections !== "object" || Array.isArray(feed.topicSections)) {
    bad("topicSections must be an object keyed by topic id");
  } else {
    for (const [key, sec] of Object.entries(feed.topicSections)) {
      const at = `topicSections.${key}`;
      if (!sec || typeof sec !== "object" || Array.isArray(sec)) { bad(`${at}: must be an object`); continue; }
      if (!Array.isArray(sec.sections)) {
        bad(`${at}: sections is required and must be an array`);
      } else if (!sec.sections.length) {
        bad(`${at}: sections is empty, so the page would render as nothing`);
      } else {
        sec.sections.forEach((b, i) => {
          const bat = `${at}.sections[${i}]`;
          if (!b || typeof b !== "object" || Array.isArray(b)) { bad(`${bat}: must be an object`); return; }
          const keys = Object.keys(b);
          if (!keys.length) { bad(`${bat}: block is empty`); return; }
          const unknown = keys.filter((k) => !RENDERED.includes(k));
          if (unknown.length) bad(`${bat}: block type ${unknown.join(", ")} is not rendered (only h, p, list are)`);
          if (!keys.some((k) => RENDERED.includes(k))) bad(`${bat}: block has no h, p or list`);
          for (const k of keys.filter((k) => k === "h" || k === "p")) if (!str(b[k])) bad(`${bat}.${k}: must be a non-empty string`);
          if (b.list !== undefined && (!Array.isArray(b.list) || !b.list.length || b.list.some((x) => !str(x)))) {
            bad(`${bat}.list: must be a non-empty array of non-empty strings`);
          }
        });
      }
      if (!Array.isArray(sec.refs)) {
        bad(`${at}: refs is required and must be an array`);
      } else {
        sec.refs.forEach((r, i) => {
          const rat = `${at}.refs[${i}]`;
          if (!r || typeof r !== "object") { bad(`${rat}: must be an object`); return; }
          if (!str(r.label)) bad(`${rat}: label is required`);
          if (!isHttps(r.url)) bad(`${rat}: url must be https`);
        });
      }
    }
  }
}

if (problems.length) {
  console.error(`FAILED: ${problems.length} problem(s) in ${FEED_PATH}:\n`);
  for (const p of problems) console.error("  - " + p);
  process.exit(1);
}

const counts = { pending: 0, approved: 0, rejected: 0 };
(feed.articles || []).forEach((a) => { counts[str(a.status)] = (counts[str(a.status)] || 0) + 1; });
console.log(`OK: ${FEED_PATH} is valid.`);
console.log(`  cases: ${(feed.cases || []).length} · organLessons: ${Object.keys(feed.organLessons || {}).length} · references: ${(feed.references || []).length}`);
console.log(`  topicSections: ${Object.keys(feed.topicSections || {}).length}`);
console.log(`  articles: ${(feed.articles || []).length} (pending ${counts.pending}, editorially_checked ${counts.editorially_checked || 0}, rejected ${counts.rejected})`);
console.log(`  updatedAt: ${feed.updatedAt || "(missing)"}`);
