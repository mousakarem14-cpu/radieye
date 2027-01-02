#!/usr/bin/env node
/**
 * RadiEye weekly feed builder.
 *
 * What it does
 *   1. Asks Europe PMC for open-access radiology / medical-imaging papers first
 *      published in the last WINDOW_DAYS days.
 *   2. Keeps only items whose licence is on the free allow-list (CC BY, CC0,
 *      public domain). Share-alike, non-commercial and no-derivatives licences
 *      are refused: they would bind the site's own content.
 *   3. Adds up to MAX_ITEMS new items to feed.json with status "pending".
 *   4. Writes a pull-request body with the abstract of each candidate so the
 *      owner can write the Arabic summary and flip the status to "editorially_checked".
 *
 * What it never does
 *   - Never sets status "editorially_checked", never touches an existing item, never
 *     removes anything, never writes outside feed.json, never needs a secret.
 *   - Never writes an empty feed: a failed or empty fetch exits non-zero.
 *
 * Usage
 *   node scripts/fetch-feed.mjs              # real run
 *   node scripts/fetch-feed.mjs --dry-run    # fetch and report, write nothing
 *   node scripts/fetch-feed.mjs --today=2026-12-21
 *
 * Exit codes
 *   0  candidates written, or nothing new to add (idempotent re-run)
 *   1  the fetch or the file failed: nothing was written
 */

import { readFileSync, writeFileSync, existsSync, renameSync, appendFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const FEED_PATH = process.env.FEED_PATH || "content/feed.json";
const NEWS_PATH = process.env.NEWS_PATH || "sources/news.json";
const MAX_ITEMS = toInt(process.env.MAX_ITEMS, 6);
const WINDOW_DAYS = toInt(process.env.WINDOW_DAYS, 7);
const EPMC_URL = "https://www.ebi.ac.uk/europepmc/webservices/rest/search";
const USER_AGENT = "RadiEye-weekly-feed/1.0 (+https://mousakarem14-cpu.github.io/radieye/)";
const PR_BODY_PATH = process.env.PR_BODY_PATH || join(tmpdir(), "radieye-feed-pr-body.md");

const args = process.argv.slice(2);
const DRY_RUN = args.includes("--dry-run");
const FORCE = args.includes("--force");
const TODAY = (args.find((a) => a.startsWith("--today=")) || "").split("=")[1] || new Date().toISOString().slice(0, 10);

/** The only licences this site may republish and translate. */
const LICENCES = [
  { test: /^cc by( \d(\.\d)?)?$/i, label: "CC BY", url: "https://creativecommons.org/licenses/by/4.0/" },
  { test: /^cc0( \d(\.\d)?)?$/i, label: "CC0", url: "https://creativecommons.org/publicdomain/zero/1.0/" },
  { test: /^public domain$/i, label: "Public domain", url: "https://creativecommons.org/publicdomain/mark/1.0/" }
];

function toInt(v, d) {
  const n = Number.parseInt(String(v ?? ""), 10);
  return Number.isFinite(n) && n > 0 ? n : d;
}

function fail(message) {
  console.error("\nFAILED: " + message);
  console.error("Nothing was written to feed.json.");
  process.exit(1);
}

function setOutput(key, value) {
  if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `${key}=${value}\n`);
}

function isoDaysAgo(days) {
  const d = new Date(TODAY + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() - days);
  return d.toISOString().slice(0, 10);
}

function decodeEntities(s) {
  return String(s)
    .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'").replace(/&amp;/g, "&");
}

function tidy(s) {
  return decodeEntities(String(s || "")).replace(/\s+/g, " ").trim();
}

function shortAuthors(s) {
  const list = String(s || "").split(/,\s*/).map((x) => x.trim()).filter(Boolean);
  if (!list.length) return "";
  if (list.length === 1) return list[0];
  if (list.length === 2) return list[0] + ", " + list[1];
  return list[0] + ", et al.";
}

function licenceFor(result) {
  const raw = tidy(result.license);
  if (!raw) return null;
  const hit = LICENCES.find((l) => l.test.test(raw));
  if (!hit) return null;
  return { label: hit.label, url: hit.url, raw };
}

function buildQuery(from, to) {
  // TITLE_ABS keeps this to papers actually about imaging. A plain keyword query
  // searches full text and drags in papers that mention "tomography" once.
  const terms = [
    "radiology", "radiological", "radiologic", "radiography", "radiograph",
    "medical imaging", "diagnostic imaging", "tomography", "computed tomography",
    "magnetic resonance", "ultrasound", "sonography"
  ];
  const topic = terms.map((t) => `TITLE_ABS:"${t}"`).join(" OR ");
  return `(OPEN_ACCESS:y) AND (SRC:MED OR SRC:PMC) AND (FIRST_PDATE:[${from} TO ${to}]) AND (${topic})`;
}

async function getJson(url, attempts = 3) {
  let lastError;
  for (let attempt = 1; attempt <= attempts; attempt++) {
    try {
      const res = await fetch(url, {
        headers: { "User-Agent": USER_AGENT, Accept: "application/json" },
        signal: AbortSignal.timeout(30000)
      });
      if (!res.ok) throw new Error(`HTTP ${res.status} ${res.statusText}`);
      const body = await res.text();
      try {
        return JSON.parse(body);
      } catch {
        throw new Error("response was not JSON: " + body.slice(0, 180));
      }
    } catch (err) {
      lastError = err;
      if (attempt < attempts) await new Promise((r) => setTimeout(r, 1500 * attempt));
    }
  }
  throw lastError;
}

async function fetchEuropePmc(from, to) {
  const params = new URLSearchParams({
    query: buildQuery(from, to),
    format: "json",
    resultType: "core",
    pageSize: "100",
    sort: "P_PDATE_D desc"
  });
  const url = `${EPMC_URL}?${params.toString()}`;
  console.log("Europe PMC query:\n  " + buildQuery(from, to) + "\n");
  let data;
  try {
    data = await getJson(url);
  } catch (err) {
    fail(`Europe PMC request failed after 3 attempts: ${err.message}`);
  }
  if (!data || !data.resultList || !Array.isArray(data.resultList.result)) {
    fail("Europe PMC returned an unexpected payload (no resultList.result).");
  }
  const results = data.resultList.result;
  const hitCount = Number(data.hitCount || results.length);
  if (!results.length) {
    fail(`Europe PMC returned 0 results for ${from}..${to}. That is not a normal week; check the query before publishing anything.`);
  }
  console.log(`Europe PMC: hitCount=${hitCount}, read=${results.length}\n`);
  return results;
}

function score(result) {
  const types = ((result.pubTypeList && result.pubTypeList.pubType) || []).map((t) => String(t).toLowerCase());
  let s = 0;
  if (types.includes("review") || types.includes("review-article")) s += 4;
  if (types.includes("research-article") || types.includes("journal article")) s += 2;
  if (types.some((t) => ["editorial", "comment", "letter", "news", "published erratum", "retraction of publication"].includes(t))) s -= 5;
  const journal = String((result.journalInfo && result.journalInfo.journal && result.journalInfo.journal.title) || result.journalTitle || "");
  if (/radiol|imaging|tomograph|magnetic resonance|ultrasound|nuclear medicine|radiograph|sonograph/i.test(journal)) s += 3;
  s += Math.min(5, Number(result.citedByCount || 0));
  if (result.doi) s += 1;
  if (String(result.abstractText || "").length > 700) s += 1;
  return s;
}

function toCandidate(result, licence) {
  const pmid = tidy(result.pmid);
  const doi = tidy(result.doi);
  const pmcid = tidy(result.pmcid);
  const journal = tidy((result.journalInfo && result.journalInfo.journal && result.journalInfo.journal.title) || result.journalTitle || "");
  const url = pmid ? `https://europepmc.org/article/MED/${pmid}` : doi ? `https://doi.org/${doi}` : "";
  return {
    id: `epmc:${pmid || doi || tidy(result.id)}`,
    status: "pending",
    title: tidy(result.title),
    journal,
    date: tidy(result.firstPublicationDate) || tidy(result.pubYear),
    url,
    doi,
    pmid,
    pmcid,
    authors: shortAuthors(result.authorString),
    source: "Europe PMC",
    licence: licence.label,
    licence_url: licence.url,
    licence_recorded: licence.raw,
    retrieved: TODAY,
    summary_ar: "",
    summary_en: "",
    is_translation: false
  };
}

function readFeed() {
  if (!existsSync(FEED_PATH)) fail(`${FEED_PATH} is missing. The app needs it; restore it from the repo instead of creating a new one.`);
  let feed;
  try {
    feed = JSON.parse(readFileSync(FEED_PATH, "utf8"));
  } catch (err) {
    fail(`${FEED_PATH} is not valid JSON (${err.message}). Fix it before running the weekly job.`);
  }
  if (!feed || typeof feed !== "object" || Array.isArray(feed)) fail(`${FEED_PATH} must contain a JSON object.`);
  if (!Array.isArray(feed.articles)) feed.articles = [];
  return feed;
}

function approvedSnapshot(feed) {
  return JSON.stringify((feed.articles || []).filter((a) => a && a.status === "editorially_checked"));
}

function readNews() {
  if (!existsSync(NEWS_PATH)) return [];
  let data;
  try {
    data = JSON.parse(readFileSync(NEWS_PATH, "utf8"));
  } catch (err) {
    fail(`${NEWS_PATH} is not valid JSON (${err.message}).`);
  }
  const items = Array.isArray(data) ? data : Array.isArray(data.items) ? data.items : [];
  return items.map((item, idx) => {
    const url = tidy(item.url);
    const title = tidy(item.title);
    const source = tidy(item.source);
    const licence = tidy(item.licence);
    const hit = LICENCES.find((l) => l.test.test(licence));
    if (!/^https:\/\//i.test(url)) fail(`${NEWS_PATH} item ${idx + 1}: url must be https.`);
    if (!title) fail(`${NEWS_PATH} item ${idx + 1}: title is required.`);
    if (!source) fail(`${NEWS_PATH} item ${idx + 1}: source is required (for example "IAEA Human Health Campus").`);
    if (!hit) fail(`${NEWS_PATH} item ${idx + 1}: licence "${licence}" is not on the allow-list (CC BY, CC0, Public domain).`);
    return {
      id: `news:${Buffer.from(url).toString("base64url").slice(0, 40)}`,
      status: "pending",
      title,
      journal: source,
      date: /^\d{4}-\d{2}-\d{2}$/.test(tidy(item.date)) ? tidy(item.date) : "",
      url,
      authors: tidy(item.authors),
      source,
      licence: hit.label,
      licence_url: hit.url,
      licence_recorded: licence,
      retrieved: TODAY,
      summary_ar: "",
      summary_en: "",
      is_translation: false
    };
  });
}

function prBody(newItems, existingCount) {
  const lines = [];
  lines.push("# Weekly RadiEye feed: " + newItems.length + " pending article(s)");
  lines.push("");
  lines.push("This pull request was opened automatically by `scripts/fetch-feed.mjs`. **Nothing here is live yet.**");
  lines.push("The app only renders items with `status: \"approved\"`, so this PR cannot publish anything on its own.");
  lines.push("");
  lines.push("## How to publish (3 steps)");
  lines.push("");
  lines.push("1. For each item below, write a 2 to 3 sentence Arabic summary in `summary_ar`, in the site's own words.");
  lines.push("   If you translate the abstract instead, set `\"is_translation\": true` so the page says so.");
  lines.push("2. Delete the items you do not want, or set their `status` to `\"rejected\"`.");
  lines.push("3. Set `status` to `\"approved\"` on the items you want, and merge this pull request.");
  lines.push("");
  lines.push("Merge to `main` publishes them; `updatedAt` in `feed.json` should be set to today (" + TODAY + ").");
  lines.push("");
  lines.push("Licence check: every item below was returned by Europe PMC with a licence on the allow-list (CC BY, CC0, public domain).");
  lines.push("");
  newItems.forEach((item, i) => {
    lines.push(`## ${i + 1}. ${item.title}`);
    lines.push("");
    lines.push(`- id: \`${item.id}\``);
    lines.push(`- journal: ${item.journal || "(not recorded)"}`);
    lines.push(`- date: ${item.date || "(not recorded)"}`);
    lines.push(`- authors: ${item.authors || "(not recorded)"}`);
    lines.push(`- licence: ${item.licence} (Europe PMC recorded "${item.licence_recorded}")`);
    lines.push(`- link: ${item.url}`);
    if (item.doi) lines.push(`- doi: ${item.doi}`);
    lines.push("");
    if (item.abstract) {
      lines.push("Abstract excerpt, for writing the Arabic summary:");
      lines.push("");
      lines.push("> " + item.abstract.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 900));
      lines.push("");
    } else {
      lines.push("_No abstract was returned for this item. Write the summary from the article itself._");
      lines.push("");
    }
  });
  lines.push("---");
  lines.push("");
  lines.push(`Feed already had ${existingCount} article(s). The job only ever appends pending items and never changes an approved one.`);
  lines.push("");
  return lines.join("\n");
}

function writeFeed(feed) {
  feed.updatedAt = TODAY;
  const tmp = FEED_PATH + ".tmp";
  writeFileSync(tmp, JSON.stringify(feed, null, 2) + "\n", "utf8");
  renameSync(tmp, FEED_PATH);
}

async function main() {
  const from = isoDaysAgo(WINDOW_DAYS);
  console.log(`RadiEye weekly feed · today=${TODAY} · window=${from}..${TODAY} · max=${MAX_ITEMS}${DRY_RUN ? " · DRY RUN" : ""}\n`);

  const feed = readFeed();
  const before = approvedSnapshot(feed);
  const existingIds = new Set(feed.articles.map((a) => a && a.id).filter(Boolean));
  const existingCount = feed.articles.length;

  // One batch per day. Without this, a re-run would keep pulling deeper into the
  // same week's results and add six more items every time it ran.
  const todaysBatch = feed.articles.filter((a) => a && a.retrieved === TODAY);
  if (todaysBatch.length && !FORCE) {
    console.log(`feed.json already holds ${todaysBatch.length} item(s) retrieved on ${TODAY}.`);
    console.log("A second run on the same day is a no-op; nothing was fetched and nothing was written.");
    console.log("Use --force only if you really want a second batch for today.");
    setOutput("changed", "false");
    setOutput("count", "0");
    return;
  }

  const results = await fetchEuropePmc(from, TODAY);

  const cleared = [];
  let rejectedLicence = 0, rejectedShape = 0;
  for (const result of results) {
    const licence = licenceFor(result);
    if (!licence) { rejectedLicence++; continue; }
    const title = tidy(result.title);
    const abstract = tidy(result.abstractText);
    const hasId = tidy(result.pmid) || tidy(result.doi);
    if (!title || title.length > 220 || !hasId || abstract.length < 200) { rejectedShape++; continue; }
    if (!/^https:\/\//i.test(tidy(result.pmid) ? `https://europepmc.org/article/MED/${tidy(result.pmid)}` : `https://doi.org/${tidy(result.doi)}`)) { rejectedShape++; continue; }
    cleared.push({ result, licence, score: score(result), abstract });
  }

  if (!cleared.length) {
    fail(`Read ${results.length} Europe PMC records but none passed the licence and shape checks ` +
      `(${rejectedLicence} blocked by licence, ${rejectedShape} by missing title/abstract/id). ` +
      "Either the query drifted or the API changed; do not publish an empty week silently.");
  }

  cleared.sort((a, b) => b.score - a.score ||
    String(b.result.firstPublicationDate || "").localeCompare(String(a.result.firstPublicationDate || "")) ||
    String(a.result.id).localeCompare(String(b.result.id)));

  const fresh = [];
  for (const entry of cleared) {
    const cand = toCandidate(entry.result, entry.licence);
    if (!cand.url || existingIds.has(cand.id)) continue;
    cand.abstract = entry.abstract;
    fresh.push(cand);
    existingIds.add(cand.id);
    if (fresh.length >= MAX_ITEMS) break;
  }

  const news = readNews();
  for (const item of news) {
    if (existingIds.has(item.id)) continue;
    fresh.push(item);
    existingIds.add(item.id);
  }

  const taken = fresh.filter((f) => f.id.startsWith("epmc:")).length;
  console.log(`Licence-cleared: ${cleared.length} · skipped (already in feed or beyond MAX_ITEMS): ${cleared.length - taken} · new: ${fresh.length}\n`);

  if (!fresh.length) {
    console.log("Nothing new this week. feed.json was not changed (this is the normal idempotent result of a re-run).");
    setOutput("changed", "false");
    setOutput("count", "0");
    process.exit(0);
  }

  console.log("New candidates (all status=pending):");
  for (const item of fresh) {
    console.log(`  · ${item.date || "----------"}  ${item.licence.padEnd(14)} ${item.journal || "(no journal)"}`);
    console.log(`    ${item.title}`);
    console.log(`    ${item.url}`);
  }
  console.log("");

  if (DRY_RUN) {
    console.log("Dry run: feed.json and the pull-request body were not written.");
    setOutput("changed", "false");
    setOutput("count", "0");
    return;
  }

  const toWrite = fresh.map(({ abstract, ...rest }) => rest);
  feed.articles = feed.articles.concat(toWrite);

  if (approvedSnapshot(feed) !== before) {
    fail("Internal check failed: an approved item would have changed. Aborting without writing.");
  }

  writeFeed(feed);

  writeFileSync(PR_BODY_PATH, prBody(fresh, existingCount), "utf8");
  console.log(`feed.json updated: ${existingCount} -> ${feed.articles.length} article(s).`);
  console.log(`Pull-request body written to ${PR_BODY_PATH}`);
  setOutput("changed", "true");
  setOutput("count", String(fresh.length));
  setOutput("body", PR_BODY_PATH);
  // One branch per run day: a shared branch could only ever be updated by force,
  // and a force push would erase the owner's review edits.
  setOutput("branch", `automation/weekly-feed-${TODAY}`);
}

main().catch((err) => fail(err && err.stack ? err.stack : String(err)));
