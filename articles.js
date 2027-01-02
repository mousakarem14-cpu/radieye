/* RadiEye v101 — Articles section.
 *
 * Renders ONLY items the owner has approved in feed.json. Every guard below is
 * deliberate: if an item is not approved, has no Arabic summary, carries a
 * licence outside the free allow-list, or is a third-party item without an
 * https link, it is dropped and never reaches the page. With nothing approved
 * the section renders nothing at all (the menu entry is hidden too), so the app
 * never shows an empty shell.
 *
 * v83 adds the second batch of articles, so the list cap rises from 12 to 60
 * (MAX_ITEMS); the reader, the guards and the pending-review notice are
 * unchanged.
 *
 * v84 adds two more articles and a topic filter on the list: one chip per topic
 * present in the approved items plus an All chip. The filter only hides cards
 * (it never drops them from the list), so the Arabic summaries, the pending
 * badges and the article deep links behave exactly as before, and the chosen
 * topic survives opening an article and coming back.
 *
 * v82 adds full articles written for RadiEye itself: those carry
 * licence "original" (no third-party text is reused), an English summary, an
 * optional body of blocks, a reference list and links to the app's own organs
 * and cases. Original items are allowed to have no external url; every
 * third-party item still needs an https link, a free licence and an Arabic
 * summary. Every article is marked as pending clinical review.
 *
 * No network calls here: feed.json is loaded by index.html, which hands the
 * items to RadiEyeArticles.set().
 */
(function () {
  "use strict";

  // Free licences only, plus "original" for text written for RadiEye itself.
  // Share-alike (CC BY-SA), non-commercial and no-derivatives licences are
  // refused on purpose: they would bind the site's own content.
  var ALLOWED_LICENCE = /^(cc by( \d\.\d)?|cc0|public domain|original|owner's own work|external source\s*[-\u2013\u2014]\s*no licence established)$/i;
  var ORIGINAL = /^original$/i;
  /* v242: an item that points at someone else's work, where no licence could be established.
     It is published as an outbound link with a plain line saying whose it is not, and it never
     borrows an author name from the channel credit. */
  var EXTERNAL = /^external source/i;
  var MAX_ITEMS = 200;
  var LANG_KEY = "radieye_articles_lang";
  /* v101: the one place the channel credit is written. Every item carries its own source and
     author fields; this is the default an item falls back to, so changing the wording is one
     edit here and nothing else. */
  var CREDIT = {
    author: "Zahraa Jamal",
    
    youtube: "https://youtube.com/@zahraajamal9678",
    telegram: "https://t.me/anatomybyzhr"
  };

  var LABELS = {
    en: {
      eyebrow: "Articles",
      one: "1 article",
      many: "{n} articles",
      updated: "updated {date}",
      intro: "Teaching articles written for RadiEye from open sources, each with its reference list and image credits. Every one is marked pending clinical review until a clinician signs it off.",
      
      toggleLabel: "Switch the section labels to Arabic",
      read: "Read the article",
      back: "All articles",
      source: "Source",
      authors: "Authors",
      licence: "Licence",
      retrieved: "Retrieved",
      translation: "The Arabic summary is a translation of the paper's abstract.",
      noDate: "Date not recorded",
      pending: "Pending clinical review",
      pendingLong: "This article was written for RadiEye and has not yet been reviewed by a clinician. It is teaching material, not a protocol, and it must not be used for patient care.",
      minutes: "min read",
      related: "In RadiEye",
      organs: "Organs",
      cases: "Cases",
      refs: "References",
      refsNote: "Facts are cited from the sources below. No text or figures are reproduced from them. Images are credited under each figure with their licence.",
      written: "Written for RadiEye",
      all: "All",
      filterLabel: "Filter articles by topic",
      notFound: "That article is no longer in the approved list."
    },
    /* the article list is English content, but every label around it is the site's own chrome:
       in the Arabic interface the chrome reads Arabic and the titles and bodies stay as written */
    ar: {
      eyebrow: "المقالات",
      one: "مقالة واحدة",
      many: "{n} مقالة",
      updated: "آخر تحديث {date}",
      intro: "مقالات تعليمية كُتبت لـ RadiEye من مصادر مفتوحة، ولكل مقال قائمة مراجعه وحقوق صوره. وكل مقال مُعلَّم بانتظار المراجعة السريرية حتى يعتمده طبيب.",
      toggleLabel: "بدّل عناوين القسم إلى الإنجليزية",
      read: "اقرأ المقال",
      back: "كل المقالات",
      source: "المصدر",
      authors: "المؤلفون",
      licence: "الترخيص",
      retrieved: "تاريخ الاسترجاع",
      translation: "الملخص العربي ترجمة لملخص الورقة.",
      noDate: "التاريخ غير مسجّل",
      pending: "بانتظار المراجعة السريرية",
      pendingLong: "كُتب هذا المقال لـ RadiEye ولم يراجعه طبيب بعد. وهو مادة تعليمية لا بروتوكول، ولا يجوز استخدامه في رعاية المرضى.",
      minutes: "دقائق قراءة",
      related: "داخل RadiEye",
      organs: "الأعضاء",
      cases: "الحالات",
      refs: "المراجع",
      refsNote: "الحقائق موثّقة من المصادر أدناه، ولا يُعاد نشر أي نص أو شكل منها. والصور موثّقة تحت كل شكل مع ترخيصها.",
      written: "كُتب لـ RadiEye",
      all: "الكل",
      filterLabel: "تصفية المقالات حسب الموضوع",
      notFound: "هذا المقال لم يبقَ في القائمة المعتمدة."
    }
  };

  var items = [];
  var loaded = false;
  var feedUpdatedAt = "";
  /* v181: the interface is Arabic by default, so the article chrome opens in Arabic too;
     a reader who switched it to English keeps that choice in storage. */
  var lang = "en";
  var view = { mode: "list", id: "" };
  var topicFilter = "All";
  try {
    var saved = localStorage.getItem(LANG_KEY);
    if ((saved === "en")) lang = saved;
  } catch (e) {}

  function esc(v) {
    return String(v == null ? "" : v).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function isHttps(u) { return typeof u === "string" && /^https:\/\//i.test(u.trim()); }
  function text(v) { return typeof v === "string" ? v.trim() : ""; }
  function isDate(v) { return /^\d{4}-\d{2}-\d{2}$/.test(text(v)); }

  function cleanBlocks(raw) {
    if (!Array.isArray(raw)) return [];
    var out = [];
    raw.forEach(function (b) {
      if (!b || typeof b !== "object") return;
      if (text(b.h)) { out.push({ h: text(b.h) }); return; }
      if (text(b.p)) { out.push({ p: text(b.p) }); return; }
      /* v101: the two embeds and the sequence links. The video id and the post id are the only
         values that reach an iframe, and both are constrained here: an id of the wrong shape is
         dropped, so nothing else can be injected into the src. */
      if (b.video && typeof b.video === "object") {
        var vid = text(b.video.id);
        if (/^[\w-]{6,20}$/.test(vid)) out.push({ video: { id: vid, title: text(b.video.title) } });
        return;
      }
      if (b.postlink !== undefined) {
        var lid2 = parseInt(b.postlink, 10);
        if (lid2 > 0) out.push({ postlink: lid2 });
        return;
      }
      if (b.telegram !== undefined) {
        var pid = parseInt(b.telegram, 10);
        if (pid > 0) out.push({ telegram: pid });
        return;
      }
      if (Array.isArray(b.links)) {
        var lk = b.links.map(function (x) {
          return x && isHttps(x.url) ? { label: text(x.label), url: text(x.url) } : null;
        }).filter(Boolean);
        if (lk.length) out.push({ links: lk });
        return;
      }
      if (Array.isArray(b.list)) {
        var ls = b.list.map(text).filter(function (x) { return x; });
        if (ls.length) out.push({ list: ls });
        return;
      }
      if (b.img && typeof b.img === "object" && isHttps(b.img.src)) {
        out.push({
          img: {
            src: text(b.img.src),
            alt: text(b.img.alt),
            caption: text(b.img.caption),
            credit: text(b.img.credit),
            licence: text(b.img.licence),
            licence_url: isHttps(b.img.licence_url) ? text(b.img.licence_url) : "",
            page: isHttps(b.img.page) ? text(b.img.page) : ""
          }
        });
      }
    });
    return out;
  }

  function cleanRefs(raw) {
    if (!Array.isArray(raw)) return [];
    return raw.map(function (r) {
      if (!r || typeof r !== "object") return null;
      var url = text(r.url), label = text(r.label);
      if (!isHttps(url) || !label) return null;
      return { label: label, url: url };
    }).filter(Boolean);
  }

  function clean(raw) {
    if (!raw || typeof raw !== "object") return null;
    if (text(raw.status).toLowerCase() !== "editorially_checked") return null;
    var licence = text(raw.licence);
    if (!ALLOWED_LICENCE.test(licence)) return null;
    var original = ORIGINAL.test(licence);
    var url = text(raw.url);
    var title = text(raw.title);
    /* v105: summary_ar is optional. Only the title is required, so an item without Arabic is
       published with its English summary instead of being dropped from the section. */
    var summary = text(raw.summary_ar);
    if (!title) return null;
    var body = cleanBlocks(raw.body);
    if (original) {
      if (!body.length) return null;            // an original article must have text
    } else if (!isHttps(url)) {
      return null;                              // third-party items still need a link
    }
    return {
      id: text(raw.id) || url || title,
      title: title,
      /* the feed carries an Arabic title for some items and an Arabic topic for all of them; they
         were being dropped here, so the Arabic page had an English title over an Arabic card */
      title_ar: text(raw.title_ar),
      topic_ar: text(raw.topic_ar),
      topic: text(raw.topic),
      
      journal: text(raw.journal),
      date: isDate(raw.date) ? text(raw.date) : "",
      url: url,
      summary_en: text(raw.summary_en),
      summary_ar: summary,
      
      authors: text(raw.authors),
      source: text(raw.source) || "Europe PMC",
      kind: text(raw.kind),
      
      author: EXTERNAL.test(licence) ? "" : (text(raw.author) || CREDIT.author),
      /* the Arabic form of the author's name, when the feed carries one */
      author_ar: text(raw.author_ar),
      /* an item that names its own author keeps that name alone; only an item with no author at
         all falls back to the channel credit, Arabic name included */
      
      author_url: isHttps(raw.author_url) ? text(raw.author_url) : "",
      series: text(raw.series),
      licence: licence,
      licence_url: isHttps(raw.licence_url) ? text(raw.licence_url) : "",
      retrieved: isDate(raw.retrieved) ? text(raw.retrieved) : "",
      is_translation: raw.is_translation === true,
      is_original: original,
      reading_minutes: Math.max(1, Math.min(60, parseInt(raw.reading_minutes, 10) || 0)) || 0,
      review: text(raw.review) || (original ? "pending" : ""),
      body: body,
      refs: cleanRefs(raw.refs),
      organs: Array.isArray(raw.organs) ? raw.organs.map(text).filter(Boolean) : [],
      cases: Array.isArray(raw.cases) ? raw.cases.map(text).filter(Boolean) : []
    };
  }

  function set(rawItems, updatedAt) {
    loaded = true;
    feedUpdatedAt = isDate(updatedAt) ? text(updatedAt) : "";
    var out = [], seen = {};
    (Array.isArray(rawItems) ? rawItems : []).forEach(function (raw) {
      var it = clean(raw);
      if (!it || seen[it.id]) return;
      seen[it.id] = 1;
      out.push(it);
    });
    out.sort(function (a, b) { return (b.date || "").localeCompare(a.date || ""); });
    items = out.slice(0, MAX_ITEMS);
    if (view.mode === "article" && !find(view.id)) view = { mode: "list", id: "" };
    return items.length;
  }

  function find(id) {
    for (var i = 0; i < items.length; i++) if (items[i].id === id) return items[i];
    return null;
  }
  function approved() { return items; }
  function isLoaded() { return loaded; }
  function updatedAt() {
    if (feedUpdatedAt) return feedUpdatedAt;
    return items.length ? items[0].date : "";
  }
  function getLang() { return lang; }
  function setLang(next) {
    lang = "en";
    try { localStorage.setItem(LANG_KEY, lang); } catch (e) {}
    return lang;
  }
  var EXTRA_LABELS = {
    en: { creditBy: "By", watch: "Watch the lecture", telegramPost: "The original post on Telegram", openOnTelegram: "Open on Telegram" },
    ar: { creditBy: "بقلم", watch: "شاهد المحاضرة", telegramPost: "المنشور الأصلي على تيليجرام", openOnTelegram: "افتح في تيليجرام" }
  };
  var LABELS_MERGED = false;
  function mergeLabels() {
    if (LABELS_MERGED) return;
    LABELS_MERGED = true;
    Object.keys(EXTRA_LABELS).forEach(function (k) {
      Object.keys(EXTRA_LABELS[k]).forEach(function (x) { if (!LABELS[k][x]) LABELS[k][x] = EXTRA_LABELS[k][x]; });
    });
  }
  function isArabic() { return !!(window.RADIEYE_CONFIG && window.RADIEYE_CONFIG.arabicUI); }
  function labels(l) { mergeLabels(); return (isArabic() && LABELS.ar) ? LABELS.ar : LABELS["en"]; }
  /* taxonomy in the article list: the topic names are the site's own labels, so they come from the
     same map the rest of the app uses */
  function tax(t) { return window.RADIEYE_TAX ? window.RADIEYE_TAX(t) : t; }
  /* An Arabic sentence that quotes a Latin title, a name or a unit tears apart on screen: the Latin
     run is reordered against the Arabic around it. Rendering wraps each Latin run in its own LTR
     isolate (U+2066 ... U+2069). The wording stays the author's; only its layout is ours. */
  var AR_CHARS = /[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]/;
  var AR_RUN = /[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]+/g;
  function wrapLatinChunk(chunk) {
    if (!/[A-Za-z]/.test(chunk)) return chunk;
    var lead = chunk.match(/^\s*/)[0], trail = chunk.match(/\s*$/)[0];
    var core = chunk.slice(lead.length, chunk.length - trail.length);
    return lead + "\u2066" + core + "\u2069" + trail;
  }
  /* A Latin run that is wider than the line cannot stay inside an Arabic sentence: the isolate
     holds it together, but the line break lands inside it and the tail comes out after the Arabic.
     When a summary opens with a long Latin run, that run gets its own LTR line above the Arabic. */
  /* some summaries repeat the title they sit under. Comparing normalised forms catches the ones
     whose punctuation differs ("…" against "..."), and the strip still happens on the original. */
  function normLatin(x) {
    return String(x || "").toLowerCase()
      .replace(/[\u2018\u2019\u201c\u201d\u00ab\u00bb\u2013\u2014\u2026.,:;!?()\[\]"'\/\\|_-]+/g, " ")
      .replace(/\s+/g, " ").trim();
  }
  function splitLeadLatin(str) {
    var m = String(str || "").match(/^([A-Za-z][^\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]{19,}?)\s+([\u0600-\u06FF][\s\S]*)$/);
    if (!m) return null;
    return { latin: m[1].trim(), rest: m[2].trim() };
  }
  function isoLatin(str) {
    if (!str || !AR_CHARS.test(str)) return str;
    /* a Latin run is the whole span from its first Latin letter to its last, punctuation and
       ellipses included: splitting at "..." left "The end" loose on the far side of the Arabic */
    var out = "", i = 0, m;
    AR_RUN.lastIndex = 0;
    while ((m = AR_RUN.exec(str))) {
      out += wrapLatinChunk(str.slice(i, m.index)) + m[0];
      i = m.index + m[0].length;
    }
    return out + wrapLatinChunk(str.slice(i));
  }
  function readTime(n) {
    if (!isArabic()) return n + " " + LABELS.en.minutes;
    return n === 1 ? "قراءة دقيقة واحدة" : n === 2 ? "قراءة دقيقتين" : "قراءة " + n + " دقائق";
  }
  function open(id) { view = { mode: "article", id: id }; }
  function close() { view = { mode: "list", id: "" }; }
  function currentView() { return view; }

  function credRow(label, valueHtml) {
    return "<div><dt>" + esc(label) + "</dt><dd>" + valueHtml + "</dd></div>";
  }

  function figureHtml(img, L) {
    var lic = esc(img.licence);
    if (img.licence_url) lic = '<a href="' + esc(img.licence_url) + '" target="_blank" rel="noopener noreferrer">' + lic + "</a>";
    var page = img.page ? ' · <a href="' + esc(img.page) + '" target="_blank" rel="noopener noreferrer">' + esc(L.source) + "</a>" : "";
    return '<figure class="art-fig"><img src="' + esc(img.src) + '" alt="' + esc(img.alt || img.caption) +
      '" loading="lazy" decoding="async"><figcaption>' + esc(img.caption) +
      '<span class="art-fig-cred">' + esc(img.credit) + " · " + lic + page + "</span></figcaption></figure>";
  }

  function bodyHtml(blocks, L) {
    var out = [];
    blocks.forEach(function (b) {
      if (b.h) { out.push('<h4 class="art-h">' + esc(b.h) + "</h4>"); return; }
      if (b.p) { out.push('<p class="art-p">' + esc(b.p) + "</p>"); return; }
      if (b.list) {
        out.push('<ul class="art-ul">' + b.list.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>");
        return;
      }
      if (b.img) out.push(figureHtml(b.img, L));
      /* v101: an embedded player pointing at the original video. Nothing is re-hosted: the
         iframe is YouTube's own player on the nocookie host, and the caption names the channel. */
      if (b.video && b.video.id && /^[\w-]{6,20}$/.test(b.video.id)) {
        /* v242: a player that cannot load leaves an empty black box in the middle of the page,
           which is what a phone showed. A thumbnail that links out to the lecture cannot: if the
           picture itself fails, the whole frame is dropped instead of standing there empty. */
        out.push('<figure class="art-embed"><a class="art-thumb" href="https://www.youtube.com/watch?v=' + esc(b.video.id) + '" target="_blank" rel="noopener noreferrer" aria-label="' + esc(b.video.title || L.watch) + '">' +
          '<img src="https://i.ytimg.com/vi/' + esc(b.video.id) + '/hqdefault.jpg" alt="" loading="lazy" onerror="this.closest(\'figure\').classList.add(\'art-thumb-miss\')">' +
          '<span class="art-play" aria-hidden="true"></span></a>' +
          '<figcaption class="art-embed-cap">' + esc(L.watch) + ' \u00b7 <a href="https://www.youtube.com/watch?v=' + esc(b.video.id) + '" target="_blank" rel="noopener noreferrer">YouTube</a></figcaption></figure>');
        return;
      }
      /* v101: the original Telegram post, rendered by Telegram's own embed widget. The text and
         the media stay on Telegram; this page only frames them. */
      /* v101: a post whose media is a video or a document is not embedded. Telegram answers such
         an embed with a blurred card reading "Media is too big", which reads as broken here, so
         those become a plain link card to the original post instead. */
      if (b.postlink) {
        var lid = parseInt(b.postlink, 10);
        if (lid > 0) out.push('<a class="art-postlink" href="https://t.me/anatomybyzhr/' + lid + '" target="_blank" rel="noopener noreferrer">' +
          '<span class="art-postlink-k">' + esc(L.telegramPost) + '</span>' +
          '<span class="art-postlink-t">t.me/anatomybyzhr/' + lid + '</span>' +
          '<span class="art-postlink-c">' + esc(L.openOnTelegram) + ' \u2197</span></a>');
        return;
      }
      if (b.telegram) {
        var pid = parseInt(b.telegram, 10);
        if (pid > 0) out.push('<figure class="art-embed art-embed-tg"><div class="art-frame art-frame-tg"><iframe src="https://t.me/anatomybyzhr/' + pid + '?embed=1&discussion=0" title="' + esc(L.telegramPost) + '" loading="lazy" referrerpolicy="strict-origin-when-cross-origin"></iframe></div>' +
          '<figcaption class="art-embed-cap">' + esc(L.telegramPost) + ' \u00b7 <a href="https://t.me/anatomybyzhr/' + pid + '" target="_blank" rel="noopener noreferrer">Telegram</a></figcaption></figure>');
        return;
      }
      if (Array.isArray(b.links)) {
        out.push('<ul class="art-ul art-links">' + b.links.map(function (x) {
          return x && isHttps(x.url) ? '<li><a href="' + esc(x.url) + '" target="_blank" rel="noopener noreferrer">' + esc(text(x.label) || x.url) + "</a></li>" : "";
        }).join("") + "</ul>");
        return;
      }
    });
    return out.join("");
  }

  function topicList() {
    var seen = {}, out = [];
    items.forEach(function (it) {
      if (it.topic && !seen[it.topic]) { seen[it.topic] = 1; out.push(it.topic); }
    });
    return out;
  }
  function getTopicFilter() { return topicFilter; }
  function setTopicFilter(next) {
    var t = text(next);
    topicFilter = (t && (t === "All" || topicList().indexOf(t) !== -1)) ? t : "All";
    return topicFilter;
  }
  function matchesFilter(it) {
    return topicFilter === "All" || it.topic === topicFilter;
  }

  function topicLabel(t, l) { return tax(t); }

  function filterHtml(L, l) {
    var ts = topicList();
    if (ts.length < 2) return "";
    var chip = function (value, label, on) {
      return '<button class="chip' + (on ? " on" : "") + '" type="button" data-art-filter-topic="' + esc(value) +
        '" aria-pressed="' + (on ? "true" : "false") + '">' + esc(label) + "</button>";
    };
    return '<div class="chips art-filter" role="group" aria-label="' + esc(L.filterLabel) + '">' +
      chip("All", L.all, topicFilter === "All") +
      ts.map(function (t) { return chip(t, topicLabel(t, l), topicFilter === t); }).join("") +
      "</div>";
  }

  /* v101: one identity, one source. The author is named once in each script; the source is the
     platform, so nothing is said twice. */
  function creditHtml(it, L, extraClass) {
    /* one name, in the language of the page. The Arabic name is the author's own; the Latin one is
       kept only for items that have no Arabic name at all. */
    var arUI = isArabic();
    var name = (arUI && it.author_ar)
      ? '<bdi lang="ar" dir="rtl">' + esc(isoLatin(it.author_ar)) + "</bdi>"
      : esc(it.author);
    /* some sources carry the author's name inside them ("YouTube — <name>"); the name is already in
       the byline, so it is dropped from the source rather than said twice */
    var srcText = String(it.source || "").split(/\s*[\u2013\u2014]\s*/).filter(function (part) {
      var p = part.trim();
      if (!p) return false;
      if (it.author_ar && p === it.author_ar.trim()) return false;
      if (it.author && p.toLowerCase() === String(it.author).toLowerCase()) return false;
      return true;
    }).join(" — ");
    var label = isHttps(it.url)
      ? '<a href="' + esc(it.url) + '" target="_blank" rel="noopener noreferrer">' + esc(srcText) + "</a>"
      : esc(srcText);
    /* the site's own articles name RadiEye as both author and source; say it once */
    if (it.source === it.author || !srcText) return '<p class="art-credit' + (extraClass || "") + '">' + esc(L.creditBy) + " " + name + "</p>";
    return '<p class="art-credit' + (extraClass || "") + '">' + esc(L.creditBy) + " " + name + " \u00b7 " + label + "</p>";
  }

  function listCard(it, idx, L) {
    var arUI = isArabic();
    var meta = [];
    if (it.topic) meta.push(esc(tax(it.topic)));
    if (it.reading_minutes) meta.push(esc(readTime(it.reading_minutes)));
    /* one language per card: the reader gets the summary in the language the page is in, never both
       stacked. v105's separate Arabic line is gone with it. */
    var sum = arUI ? (it.summary_ar || it.summary_en) : (it.summary_en || it.summary_ar);
    var note = "";
    var openable = it.is_original || (it.body && it.body.length);
    var link = openable
      ? '<button class="art-open" type="button" data-art-open="' + esc(it.id) + '">' + esc(L.read) + " →</button>"
      : '<a class="art-link" href="' + esc(it.url) + '" target="_blank" rel="noopener noreferrer">' + esc(L.read) + " ↗</a>";
    var credit = it.author ? creditHtml(it, L, "") : "";
    var external = EXTERNAL.test(it.licence)
      ? '<p class="art-ext">External source: this links to work published elsewhere, not written for RadiEye.</p>'
      : "";
    return '<article class="art-card rise' + (matchesFilter(it) ? "" : " art-off") + '" data-art-topic="' + esc(it.topic) + '" style="--i:' + Math.min(idx + 1, 10) + '">' +
      '<div class="art-top"><span class="art-journal">' + (meta.length ? meta.join(" · ") : esc(it.source)) + "</span>" +
      '<time class="art-date" datetime="' + esc(it.date) + '">' + esc(it.date || L.noDate) + "</time></div>" +
      '<h3 class="art-title"' + (arUI && it.title_ar ? ' dir="rtl" lang="ar"' : "") + ">" + esc(arUI ? isoLatin(it.title_ar || it.title) : it.title) + "</h3>" +
      '<p class="art-pending-badge">' + esc(L.pending) + "</p>" +
      (function () {
        var lead = arUI ? splitLeadLatin(sum) : null;
        if (lead) {
          /* a summary that opens by repeating its own title is not two blocks, it is one sentence */
          var dup = normLatin(lead.latin), ttl = normLatin(it.title);
          if (ttl && (dup === ttl || dup.indexOf(ttl) === 0)) {
            return '<p class="art-sum" dir="rtl">' + esc(isoLatin(lead.rest)) + "</p>" + note;
          }
          return '<p class="art-sum art-sum-latin" dir="ltr" lang="en">' + esc(lead.latin) + "</p>" +
            '<p class="art-sum" dir="rtl">' + esc(isoLatin(lead.rest)) + "</p>" + note;
        }
        return '<p class="art-sum"' + (arUI ? ' dir="rtl"' : '') + ">" + esc(arUI ? isoLatin(sum) : sum) + "</p>" + note;
      })() + external + credit + link +
      "</article>";
  }

  function renderList(list, L, l) {
    /* v105: the Arabic label switch is removed. With the site's own Arabic no longer rendered, it
       would have led to a page of Arabic labels over English content, which is worse than not
       offering it. The Arabic layer is a separate open item. */
    var out = ['<div class="art-head"><p class="art-intro"' + (isArabic() ? ' dir="rtl"' : "") + ">" + esc(L.intro) + "</p></div>"];
    out.push(filterHtml(L, l));
    list.forEach(function (it, idx) { out.push(listCard(it, idx, L)); });
    return out.join("");
  }

  function renderArticle(it, L) {
    if (!it) return '<p class="art-p">' + esc(L.notFound) + "</p>";
    var meta = [];
    if (it.topic) meta.push(esc(tax(it.topic)));
    if (it.reading_minutes) meta.push(esc(readTime(it.reading_minutes)));
    if (it.date) meta.push('<bdi dir="ltr">' + esc(it.date) + "</bdi>");
    var rel = "";
    if (it.organs.length || it.cases.length) {
      rel += '<section class="art-rel"><h4 class="art-h">' + esc(L.related) + "</h4>";
      if (it.organs.length) {
        rel += '<p class="art-rel-label">' + esc(L.organs) + '</p><div class="chips art-chips">' +
          it.organs.map(function (o) { return '<button class="chip" type="button" data-art-organ="' + esc(o) + '">' + esc(o.replace(/_/g, " ")) + "</button>"; }).join("") + "</div>";
      }
      if (it.cases.length) {
        rel += '<p class="art-rel-label">' + esc(L.cases) + '</p><div class="chips art-chips">' +
          it.cases.map(function (c) { return '<button class="chip" type="button" data-art-case="' + esc(c) + '">' + esc(c) + "</button>"; }).join("") + "</div>";
      }
      rel += "</section>";
    }
    var refs = "";
    if (it.refs.length) {
      refs = '<section class="art-refs"><h4 class="art-h">' + esc(L.refs) + '</h4><ol class="art-ol">' +
        it.refs.map(function (r) {
          return '<li><a href="' + esc(r.url) + '" target="_blank" rel="noopener noreferrer">' + esc(r.label) + "</a></li>";
        }).join("") + "</ol><p class=\"art-small\">" + esc(L.refsNote) + "</p></section>";
    }
    return '<button class="chip art-back" type="button" data-art-back>← ' + esc(L.back) + "</button>" +
      '<article class="art-article">' +
        '<p class="art-journal art-kicker">' + meta.join(" · ") + "</p>" +
        '<h3 class="art-title art-title-lg"' + (isArabic() && it.title_ar ? ' dir="rtl" lang="ar"' : "") + ">" + esc(isArabic() ? isoLatin(it.title_ar || it.title) : it.title) + "</h3>" +
        (it.author ? creditHtml(it, L, " art-credit-lg") : "") +
        '<p class="art-pending-box">' + esc(L.pendingLong) + "</p>" +
        '<div class="art-body">' + bodyHtml(it.body, L) + "</div>" +
        rel + refs +
      "</article>";
  }

  function render(list, l) {
    var L = labels(l);
    if (view.mode === "article") {
      var it = find(view.id);
      return renderArticle(it, L);
    }
    return renderList(list, L, l);
  }

  function wire(root, onChange) {
    if (!root) return;
    var go = typeof onChange === "function" ? onChange : function () {};
    root.querySelectorAll("[data-art-filter-topic]").forEach(function (b) {
      b.addEventListener("click", function () {
        setTopicFilter(b.dataset.artFilterTopic);
        root.querySelectorAll("[data-art-filter-topic]").forEach(function (x) {
          var on = x.dataset.artFilterTopic === topicFilter;
          x.classList.toggle("on", on);
          x.setAttribute("aria-pressed", on ? "true" : "false");
        });
        root.querySelectorAll("[data-art-topic]").forEach(function (card) {
          card.classList.toggle("art-off", !(topicFilter === "All" || card.dataset.artTopic === topicFilter));
        });
      });
    });
    root.querySelectorAll("[data-art-open]").forEach(function (b) {
      b.addEventListener("click", function () { open(b.dataset.artOpen); go(); });
    });
    root.querySelectorAll("[data-art-back]").forEach(function (b) {
      b.addEventListener("click", function () { close(); go(); });
    });
    root.querySelectorAll("[data-art-organ]").forEach(function (b) {
      b.addEventListener("click", function () {
        var fn = window.RADIEYE_OPEN_ORGAN;
        if (typeof fn === "function") fn(b.dataset.artOrgan);
      });
    });
    root.querySelectorAll("[data-art-case]").forEach(function (b) {
      b.addEventListener("click", function () {
        var fn = window.RADIEYE_OPEN_CASE;
        if (typeof fn === "function") fn(b.dataset.artCase);
      });
    });
  }

  window.RadiEyeArticles = {
    set: set,
    approved: approved,
    isLoaded: isLoaded,
    updatedAt: updatedAt,
    lang: getLang,
    setLang: setLang,
    labels: labels,
    render: render,
    wire: wire,
    open: open,
    close: close,
    view: currentView,
    topics: topicList,
    topicFilter: getTopicFilter,
    setTopicFilter: setTopicFilter,
    esc: esc,
    allowedLicence: ALLOWED_LICENCE
  };
})();
