# Channels: how the author's YouTube and Telegram content gets into the site

The Articles section carries the author's own teaching from two public channels:

- YouTube: [@zahraajamal9678](https://youtube.com/@zahraajamal9678) — "التقني زهراء جمال", channel id `UCJoRUddDklWuUB3HIwcf54A`
- Telegram: [t.me/anatomybyzhr](https://t.me/anatomybyzhr) — "• RadiEye Anatomy | العين الشعاعية للتشريح"

Nothing is re-hosted. A video is an embedded YouTube player; a Telegram item is Telegram's own post embed. Every item carries `author`, `author_ar`, `author_url`, `source` and `licence: "author permission"`, and the credit line renders under the title on the card and in the reader. The default wording lives in one constant, `CREDIT` in `articles.js`.

## What runs, and when

`.github/workflows/channels-sync.yml` runs **daily at 06:00 UTC**, and can be started by hand from the Actions tab (`workflow_dispatch`).

It runs `scripts/sync-channels.mjs`, which:

1. reads `content/feed.json`;
2. fetches the YouTube channel RSS (`https://www.youtube.com/feeds/videos.xml?channel_id=UCJoRUddDklWuUB3HIwcf54A`) and the Telegram public preview (`https://t.me/s/anatomybyzhr`);
3. matches every item on its **url** (the video id or the post id), never on a date;
4. applies the review gate below;
5. validates the result in a temp file with `scripts/validate-feed.mjs`, and only then writes `content/feed.json`;
6. the workflow commits **only when `content/feed.json` actually changed**.

No secret, no key, no login: both sources are public pages.

## The review gate

He does not review each run, and junk does not go up. So the filter is explicit and anything it is unsure about waits.

**Publishes on its own**

- A video from the author's YouTube channel. It is her own published lecture and the item only embeds it.
- A Telegram post with a real body and a subject: 400 characters or more, at least one Latin-script term (or 700+ characters of Arabic prose), not a question on its own, not an announcement, condolence or personal message, and not a bare link.

**Waits in the queue, with a reason**

- a post with no text (a bare photo or video)
- a poll (a quiz candidate — see "Not built yet")
- a voice note
- a post under 400 characters, or a one-line question
- an announcement, a condolence, a personal message, or a bare link
- anything the filter cannot classify with confidence

The gate also covers the item types added later: a document from the channel goes through the same classifier and waits if its provenance is unclear (one PDF is held for exactly that reason), and an equipment article written for the site is never produced by the sync at all - the script only creates lecture, post and document items, so a scheduled run can never publish site-written content around the review.

The queue is `../radieye-review-queue.json`, beside the repo and outside the deployed tree, so a waiting item is never served with the site. To see it in one screen:

```bash
QUEUE_PATH=../radieye-review-queue.json node scripts/channels-queue.mjs          # counts by reason, with a few examples
QUEUE_PATH=../radieye-review-queue.json node scripts/channels-queue.mjs --all    # every waiting item
```

Nothing in the queue is on the site. To publish one, move it into `content/feed.json` as an approved item in the same shape as the others; to drop it, delete the entry. The queue is idempotent too: an entry is kept until it publishes, and a post that later publishes is removed from the queue automatically.

## Running it by hand

```bash
# what would happen today, changing nothing
node scripts/sync-channels.mjs --dry-run

# do it
node scripts/sync-channels.mjs

# check the result
node scripts/validate-feed.mjs
node scripts/channels-queue.mjs
```

The script exits non-zero and writes nothing if a fetch fails, if a page does not parse into items, or if the new feed fails validation. A failed scheduled run shows up as a failed workflow, which GitHub emails to the repository owner.

## Adding a third channel

Add one function that fetches and parses the source into a list of `{id, date, text, ...}`, one `newXItem()` that returns an item in the same shape as the others (with `author`, `source`, `url`, `licence`), and one branch in `main()` that runs the items through a classifier like `classifyPost()` and appends them. Keep the url key unique: it is what makes the run idempotent. Add the reason strings to the gate table above, and add the source to the credit constant if it is a different author.

## The honest answer on Telegram fragility

The Telegram side reads the **public preview page** (`t.me/s/<channel>`), which is HTML meant for humans, not a documented API. If Telegram changes its markup, or the channel goes private or turns the preview off, the parse yields zero posts and `parseTelegram()` throws. The job then **fails loudly and does not touch `content/feed.json`**: nothing is published wrong, and nothing is committed. The cost of a layout change is a failed workflow run and a stopped feed until the parser's class names are updated — not bad data on the site. That is why the parse asserts on a non-zero item count rather than trusting an empty result.

## Not built yet (planned for v102)

- **Quizzes from the 59 polls.** Telegram quiz polls carry a correct answer and plain polls do not, so only the scored ones can become interactive items. The queue already labels polls as quiz candidates.
- **Exams, reviews and the 3 documents.** They need a review section and a provenance decision per document; anything unclear stays in the queue.
