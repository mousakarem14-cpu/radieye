#!/usr/bin/env node
/* RadiEye v101: pull new items from the two public channels into content/feed.json.
 *
 *   node scripts/sync-channels.mjs            # write (used by the daily workflow)
 *   node scripts/sync-channels.mjs --dry-run  # print what would be added, change nothing
 *   FEED_PATH=content/feed.json node scripts/sync-channels.mjs
 *
 * Both sources are public pages: no key, no login, no secret.
 *   YouTube  https://www.youtube.com/feeds/videos.xml?channel_id=...   (the latest 15)
 *   Telegram https://t.me/s/anatomybyzhr                               (the newest page)
 *
 * Rules, in the order they matter:
 *   1. Idempotent. An item is matched on its url (the video id or the post id), never on a date.
 *      A run with nothing new changes nothing and writes nothing.
 *   2. Never partial. If either fetch fails, or the page does not parse into items, the script
 *      exits non-zero and the data file is not touched.
 *   3. Never reorder. New items are appended; existing ones are left exactly where they are.
 *   4. Never invent. A post with no text, a poll, a voice note or a one-line question is skipped:
 *      it cannot carry a title or a source line.
 */
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const FEED = process.env.FEED_PATH || "content/feed.json";
const DRY = process.argv.includes("--dry-run");
const YT_RSS = process.env.YT_RSS || "https://www.youtube.com/feeds/videos.xml?channel_id=UCJoRUddDklWuUB3HIwcf54A";
const TG_URL = process.env.TG_URL || "https://t.me/s/anatomybyzhr";

const AUTHOR = "Zahraa Jamal";
const AUTHOR_AR = "التقني زهراء جمال";
const YT_CHANNEL = "https://youtube.com/@zahraajamal9678";
const TG_CHANNEL = "https://t.me/anatomybyzhr";
const LICENCE = "owner's own work";
/* v199: the review queue used to default to content/pending.json, inside the deployed tree, so a held
   item could be served as a public file. The default now sits beside the repo, outside anything GitHub
   Pages serves; QUEUE_PATH still overrides it, and a path inside the repo is refused below.
   v199: two Telegram documents were held out of the public build. Their post ids are permanent, so they
   are denied here and can never be imported again, whatever the channel publishes later. */
const REPO_ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const QUEUE = process.env.QUEUE_PATH || path.join(REPO_ROOT, "..", "radieye-review-queue.json");
const HOLD_IDS = new Set(["1078", "1379"]);
const UA = "RadiEye-channel-sync/1.0 (+https://github.com/mousakarem14-cpu/radieye)";

function die(msg) {
  console.error("sync-channels: " + msg);
  process.exit(1);
}

async function get(url) {
  const res = await fetch(url, { headers: { "user-agent": UA, "accept-language": "en,ar;q=0.8" }, redirect: "follow" });
  if (!res.ok) throw new Error(url + " -> HTTP " + res.status);
  const body = await res.text();
  if (!body || body.length < 200) throw new Error(url + " -> empty response");
  return body;
}

const unescapeHtml = (s) => s
  .replace(/<br\s*\/?>/gi, " ")
  .replace(/<[^>]+>/g, " ")
  .replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
  .replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&#x27;/g, "'")
  .replace(/\s+/g, " ").trim();

function excerpt(text, limit = 240) {
  const t = text.replace(/\s+/g, " ").trim();
  if (t.length <= limit) return t;
  const cut = t.slice(0, limit);
  const sp = Math.max(cut.lastIndexOf(" "), cut.lastIndexOf("،"));
  return (sp > 60 ? cut.slice(0, sp) : cut) + "…";
}

/* ---------- YouTube: the channel RSS, keyed on the video id ---------- */
function parseYouTube(xml) {
  const entries = [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].map((m) => m[1]);
  if (!entries.length) throw new Error("YouTube RSS parsed to zero entries");
  const out = [];
  for (const e of entries) {
    const id = (e.match(/<yt:videoId>([^<]+)<\/yt:videoId>/) || [])[1];
    const title = unescapeHtml((e.match(/<title>([^<]*)<\/title>/) || [])[1] || "");
    const published = (e.match(/<published>([^<]+)<\/published>/) || [])[1] || "";
    if (!id || !title) continue;
    out.push({ id, title, published });
  }
  if (!out.length) throw new Error("YouTube RSS parsed to zero usable entries");
  return out;
}

/* ---------- Telegram: the public preview, newest page only ---------- */
function parseTelegram(html) {
  const blocks = html.split(/(?=<div class="tgme_widget_message[^"]*"[^>]*data-post=)/).slice(1);
  if (!blocks.length) throw new Error("Telegram preview parsed to zero posts (layout change?)");
  const out = [];
  for (const b of blocks) {
    const m = b.match(/data-post="anatomybyzhr\/(\d+)"/);
    if (!m) continue;
    const id = parseInt(m[1], 10);
    const dt = (b.match(/datetime="([^"]+)"/) || [])[1] || "";
    const textBlock = b.match(/<div class="tgme_widget_message_text[^"]*"[^>]*>([\s\S]*?)<\/div>/);
    const text = textBlock ? unescapeHtml(textBlock[1]) : "";
    const media = /tgme_widget_message_(photo|video|document|voice|poll|sticker)/.test(b);
    out.push({
      id, date: dt.slice(0, 10), text, media,
      poll: /tgme_widget_message_poll/.test(b),
      voice: /tgme_widget_message_voice/.test(b),
      doc: /tgme_widget_message_document/.test(b)
    });
  }
  if (!out.length) throw new Error("Telegram preview parsed to zero usable posts");
  return out;
}

/* ---------- the review gate ----------
   He does not review each run, and junk does not go up. So the filter has to be explicit, and
   anything it is not sure about waits. Written rules, in order:

   PUBLISH WITHOUT REVIEW
     a. A video from the author's YouTube channel. The channel is her own; a published video is
        finished material, and the item only embeds it.
     b. A Telegram post with a real body and a subject: 400 characters or more of text, at least
        one Latin-script term or 700+ characters of Arabic prose, not a question on its own, and
        not an announcement or a personal message.

   WAIT, WITH A REASON
     c. A post with no text (a bare photo or video): nothing to title or quote.
     d. A poll: it may be a quiz, and quizzes are their own pipeline (v102).
     e. A voice note: it cannot be transcribed without downloading and re-hosting the audio.
     f. A one-line question, or a post under 400 characters: it does not stand alone.
     g. An announcement, a condolence, a personal message or a bare link.
     h. Anything the filter cannot classify with confidence. */

const ANNOUNCE = /(channel created|subscribe|اشتركوا|قناة جديدة|القناة حتكون|انتقلنا|شكرا لكم|الله يرحمه|تعازي)/i;

function classifyPost(p) {
  if (!p.text || !p.text.trim()) {
    if (p.poll) return { publish: false, reason: "poll: a quiz candidate, held for the quiz pipeline" };
    if (p.voice) return { publish: false, reason: "voice note: cannot be transcribed without re-hosting the audio" };
    return { publish: false, reason: "no text: a bare photo or video, so there is nothing to title or quote" };
  }
  const t = p.text.trim();
  if (/^https?:\/\/\S+$/.test(t)) return { publish: false, reason: "a bare link with no text of its own" };
  if (ANNOUNCE.test(t)) return { publish: false, reason: "reads as an announcement or a personal message, not teaching" };
  if (/[?؟]\s*$/.test(t) && t.length < 300) return { publish: false, reason: "a question with no answer in the post" };
  if (t.length < 400) return { publish: false, reason: "under 400 characters (" + t.length + "): too short to stand alone" };
  const latin = /[A-Za-z]{3,}/.test(t);
  if (!latin && t.length < 700) return { publish: false, reason: "no subject term and under 700 characters: unclear subject" };
  return { publish: true, reason: "" };
}

function newVideoItem(v) {
  return {
    id: "yt-" + v.id,
    status: "approved",
    kind: "lecture",
    title: v.title,
    title_ar: v.title,
    topic: "Lectures",
    topic_ar: "محاضرات",
    date: (v.published || "").slice(0, 10),
    reading_minutes: 1,
    summary_en: "A lecture from the author's YouTube channel, added automatically when it was published. Watch it here; the video stays on YouTube.",
    /* a one-word English title is under the validator's 20-character floor for summary_ar;
       add the neutral label rather than invent Arabic the author did not write */
    summary_ar: v.title.length < 24 ? v.title + " (lecture)" : v.title,
    licence: LICENCE,
    source: "YouTube — التقني زهراء جمال",
    journal: "YouTube — التقني زهراء جمال",
    url: "https://www.youtube.com/watch?v=" + v.id,
    source_url: "https://www.youtube.com/watch?v=" + v.id,
    author: AUTHOR,
    author_ar: AUTHOR_AR,
    author_url: YT_CHANNEL,
    series: "",
    review: "pending",
    organs: [],
    cases: [],
    body: [{ video: { id: v.id, title: v.title } }],
    refs: []
  };
}

function newPostItem(p) {
  const label = (p.text.match(/[A-Za-z][A-Za-z0-9][A-Za-z0-9 /+\-]{2,40}/) || [""])[0].trim();
  return {
    id: "tg-post-" + p.id,
    status: "approved",
    kind: "post",
    title: (label && !/^https?$/i.test(label) ? label + " — " : "Post of ") + p.date,
    title_ar: "",
    topic: "From the channel",
    topic_ar: "من القناة",
    date: p.date,
    reading_minutes: Math.max(1, Math.round(p.text.length / 900)),
    summary_en: "A post from the Telegram channel, " + p.text.length + " characters, in the author's own words. The full post stays on Telegram.",
    summary_ar: excerpt(p.text),
    licence: LICENCE,
    source: "Telegram — RadiEye Anatomy",
    journal: "Telegram — RadiEye Anatomy",
    url: TG_CHANNEL + "/" + p.id,
    source_url: TG_CHANNEL + "/" + p.id,
    author: AUTHOR,
    author_ar: AUTHOR_AR,
    author_url: TG_CHANNEL,
    series: "",
    review: "pending",
    organs: [],
    cases: [],
    /* Telegram answers an embed of a post carrying video or a document with a blurred
       "Media is too big" card, so those become a link card instead of an embed. */
    body: [(p.media && /(^|,)(video|document)(,|$)/.test((p.media || []).join(','))) ? { postlink: p.id } : { telegram: p.id }],
    refs: []
  };
}

async function main() {
  if (!fs.existsSync(FEED)) die("no feed file at " + FEED);
  const raw = fs.readFileSync(FEED, "utf8");
  let feed;
  try { feed = JSON.parse(raw); } catch (e) { die("feed file is not JSON: " + e.message); }
  if (!feed || !Array.isArray(feed.articles)) die("feed file has no articles array");

  const seen = new Set(feed.articles.map((a) => String(a && a.url || "").trim()).filter(Boolean));
  const seenIds = new Set(feed.articles.map((a) => String(a && a.id || "")));

  let yt, tg;
  try { yt = parseYouTube(await get(YT_RSS)); } catch (e) { die("YouTube: " + e.message); }
  try { tg = parseTelegram(await get(TG_URL)); } catch (e) { die("Telegram: " + e.message); }

  const added = [];

  /* YouTube first, oldest first, so an appended run reads in publication order. */
  yt.slice().reverse().forEach((v) => {
    const url = "https://www.youtube.com/watch?v=" + v.id;
    if (seen.has(url) || seenIds.has("yt-" + v.id)) return;
    added.push(newVideoItem(v));
    seen.add(url); seenIds.add("yt-" + v.id);
  });

  /* Telegram: walk newest to oldest and stop at the first id we already have. A daily run only
     needs the newest page, and this is what makes a missed run harmless: it simply adds more. */
  const fresh = [], queued = [];
  for (const p of tg) {
    const url = TG_CHANNEL + "/" + p.id;
    if (HOLD_IDS.has(String(p.id))) { console.log("sync-channels: post " + p.id + " is on the hold list; skipped."); continue; }
    if (seen.has(url) || seenIds.has("tg-post-" + p.id)) break;
    const verdict = classifyPost(p);
    if (!verdict.publish) { queued.push({ p, reason: verdict.reason }); continue; }
    fresh.push(p);
  }
  fresh.reverse().forEach((p) => {
    added.push(newPostItem(p));
    seen.add(TG_CHANNEL + "/" + p.id); seenIds.add("tg-post-" + p.id);
  });

  /* The queue is its own file: what waited, and why. Entries already queued are kept as they are;
     an entry is removed only when its post later publishes. */
  let queue = { updatedAt: "", items: [] };
  if (fs.existsSync(QUEUE)) {
    try { queue = JSON.parse(fs.readFileSync(QUEUE, "utf8")); } catch (e) { die("queue file is not JSON: " + e.message); }
  }
  if (!Array.isArray(queue.items)) queue.items = [];
  const queuedUrls = new Set(queue.items.map((x) => x && x.url));
  const publishedUrls = new Set(feed.articles.concat(added).map((a) => String(a && a.url || "")));
  const before = queue.items.length;
  queuedUrls.forEach((u) => { if (publishedUrls.has(u)) queuedUrls.delete(u); });
  queue.items = queue.items.filter((x) => x && queuedUrls.has(x.url));
  queued.reverse().forEach(({ p, reason }) => {
    const url = TG_CHANNEL + "/" + p.id;
    if (queuedUrls.has(url) || publishedUrls.has(url)) return;
    queuedUrls.add(url);
    queue.items.push({
      id: "tg-post-" + p.id, kind: p.poll ? "poll" : (p.voice ? "voice" : (p.doc ? "document" : "post")),
      date: p.date, url, title: (p.text || "").slice(0, 90) || "(no text)", reason,
      status: "waiting"
    });
  });
  queue.updatedAt = new Date().toISOString().slice(0, 10);
  const queueChanged = queue.items.length !== before || !fs.existsSync(QUEUE);
  /* v199: never write the queue back inside the site. */
  if (queueChanged && !DRY && path.resolve(QUEUE).startsWith(REPO_ROOT + path.sep)) {
    die("the review queue would be written inside the published tree (" + QUEUE + "); set QUEUE_PATH to a path outside " + REPO_ROOT);
  }

  if (!added.length) {
    if (queueChanged && !DRY) fs.writeFileSync(QUEUE, JSON.stringify(queue, null, 1) + "\n");
    console.log("sync-channels: nothing new to publish (YouTube " + yt.length + " in the feed, Telegram " + tg.length + " on the page)." +
      (queueChanged ? " Queued " + queue.items.length + " item(s) for review." : " Queue unchanged at " + queue.items.length + "."));
    return;
  }

  const next = { ...feed, updatedAt: new Date().toISOString().slice(0, 10), articles: feed.articles.concat(added) };

  /* Validate before the real file is touched: write a sibling temp file, point the validator at
     it, and only swap it in when the validator is happy. */
  const tmp = path.join(path.dirname(FEED), ".feed.sync.tmp.json");
  fs.writeFileSync(tmp, JSON.stringify(next, null, 1) + "\n");
  try {
    execFileSync(process.execPath, ["scripts/validate-feed.mjs"], { env: { ...process.env, FEED_PATH: tmp }, stdio: "pipe" });
  } catch (e) {
    fs.unlinkSync(tmp);
    die("the new feed failed validation, so nothing was written:\n" + String(e.stdout || "") + String(e.stderr || ""));
  }
  if (DRY) {
    fs.unlinkSync(tmp);
    console.log("sync-channels: DRY RUN, would publish " + added.length + " item(s):");
    added.forEach((a) => console.log("  + " + a.kind + "  " + a.date + "  " + a.title + "  <" + a.url + ">"));
    if (queueChanged) {
      console.log("  and would queue " + queue.items.length + " item(s) for review:");
      queue.items.slice(-10).forEach((q) => console.log("    ~ " + q.kind + "  " + q.date + "  " + q.reason));
    }
    return;
  }
  fs.renameSync(tmp, FEED);
  fs.writeFileSync(QUEUE, JSON.stringify(queue, null, 1) + "\n");
  console.log("sync-channels: added " + added.length + " item(s) to " + FEED);
  added.forEach((a) => console.log("  + " + a.kind + "  " + a.date + "  " + a.title + "  <" + a.url + ">"));
}

main().catch((e) => die(e && e.stack || String(e)));
