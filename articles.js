/* RadiEye v64 — Weekly articles section.
 *
 * Renders ONLY items the owner has approved in feed.json. Every guard below is
 * deliberate: if an item is not approved, has no https link, has no Arabic
 * summary, or carries a licence outside the free allow-list, it is dropped and
 * never reaches the page. With nothing approved the section renders nothing at
 * all (the menu entry is hidden too), so the app never shows an empty shell.
 *
 * No network calls here: feed.json is loaded by index.html, which hands the
 * items to RadiEyeArticles.set().
 */
(function () {
  "use strict";

  // Free licences only. Share-alike (CC BY-SA), non-commercial and no-derivatives
  // licences are refused on purpose: they would bind the site's own content.
  var ALLOWED_LICENCE = /^(cc by( \d\.\d)?|cc0|public domain)$/i;
  var MAX_ITEMS = 12;
  var LANG_KEY = "radieye_articles_lang";

  var LABELS = {
    en: {
      eyebrow: "Weekly articles",
      one: "1 article",
      many: "{n} articles",
      updated: "updated {date}",
      intro: "Chosen each week from open-access journals and agency news that allow reuse, then published only after a review. Each summary is written in RadiEye's own words, not copied from the paper.",
      toggle: "العربية",
      toggleLabel: "Switch the section labels to Arabic",
      read: "Read the article",
      source: "Source",
      authors: "Authors",
      licence: "Licence",
      retrieved: "Retrieved",
      translation: "The Arabic summary is a translation of the paper's abstract.",
      noDate: "Date not recorded"
    },
    ar: {
      eyebrow: "مقالات أسبوعية",
      one: "مقالة واحدة",
      many: "{n} مقالات",
      updated: "آخر تحديث {date}",
      intro: "تُختار كل أسبوع من دورات مفتوحة الوصول ومواقع هيئات تسمح بإعادة الاستخدام، ولا تُنشر إلا بعد المراجعة. كل ملخص مكتوب بصياغة RadiEye، وليس نسخًا من الورقة.",
      toggle: "English",
      toggleLabel: "Switch the section labels to English",
      read: "اقرأ المقال",
      source: "المصدر",
      authors: "المؤلفون",
      licence: "الترخيص",
      retrieved: "تاريخ الجلب",
      translation: "الملخص العربي ترجمة لنص الملخص العلمي.",
      noDate: "التاريخ غير مسجل"
    }
  };

  var items = [];
  var loaded = false;
  var feedUpdatedAt = "";
  var lang = "en";
  try {
    var saved = localStorage.getItem(LANG_KEY);
    if (saved === "ar" || saved === "en") lang = saved;
  } catch (e) {}

  function esc(v) {
    return String(v == null ? "" : v).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function isHttps(u) { return typeof u === "string" && /^https:\/\//i.test(u.trim()); }
  function text(v) { return typeof v === "string" ? v.trim() : ""; }
  function isDate(v) { return /^\d{4}-\d{2}-\d{2}$/.test(text(v)); }

  function clean(raw) {
    if (!raw || typeof raw !== "object") return null;
    if (text(raw.status).toLowerCase() !== "approved") return null;
    var url = text(raw.url);
    var title = text(raw.title);
    var summary = text(raw.summary_ar);
    if (!isHttps(url) || !title || summary.length < 20) return null;
    if (!ALLOWED_LICENCE.test(text(raw.licence))) return null;
    return {
      id: text(raw.id) || url,
      title: title,
      journal: text(raw.journal),
      date: isDate(raw.date) ? text(raw.date) : "",
      url: url,
      summary_ar: summary,
      authors: text(raw.authors),
      source: text(raw.source) || "Europe PMC",
      licence: text(raw.licence),
      licence_url: isHttps(raw.licence_url) ? raw.licence_url.trim() : "",
      retrieved: isDate(raw.retrieved) ? text(raw.retrieved) : "",
      is_translation: raw.is_translation === true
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
    return items.length;
  }

  function approved() { return items; }
  function isLoaded() { return loaded; }
  function updatedAt() {
    if (feedUpdatedAt) return feedUpdatedAt;
    return items.length ? items[0].date : "";
  }
  function getLang() { return lang; }
  function setLang(next) {
    lang = next === "ar" ? "ar" : "en";
    try { localStorage.setItem(LANG_KEY, lang); } catch (e) {}
    return lang;
  }
  function labels(l) { return LABELS[l === "ar" ? "ar" : "en"]; }

  function credRow(label, valueHtml) {
    return "<div><dt>" + esc(label) + "</dt><dd>" + valueHtml + "</dd></div>";
  }

  function render(list, l) {
    var L = labels(l);
    var rtl = l === "ar";
    var out = [];
    out.push(
      '<div class="art-head"><p class="art-intro" dir="auto">' + esc(L.intro) + "</p>" +
      '<button class="chip" id="art-lang" type="button" aria-label="' + esc(L.toggleLabel) + '">' + esc(L.toggle) + "</button></div>"
    );
    list.forEach(function (it, idx) {
      var lic = esc(it.licence);
      if (it.licence_url) {
        lic = '<a href="' + esc(it.licence_url) + '" target="_blank" rel="noopener noreferrer">' + lic + "</a>";
      }
      var cred = "";
      cred += credRow(L.source, esc(it.source));
      if (it.authors) cred += credRow(L.authors, esc(it.authors));
      cred += credRow(L.licence, lic);
      if (it.retrieved) cred += credRow(L.retrieved, esc(it.retrieved));
      var top = '<div class="art-top"><span class="art-journal" dir="auto">' + esc(it.journal || it.source) + "</span>" +
        '<time class="art-date" datetime="' + esc(it.date) + '">' + esc(it.date || L.noDate) + "</time></div>";
      var note = it.is_translation ? '<p class="art-note" dir="' + (rtl ? "rtl" : "auto") + '">' + esc(L.translation) + "</p>" : "";
      out.push(
        '<article class="art-card rise" style="--i:' + Math.min(idx + 1, 10) + '">' +
          top +
          '<h3 class="art-title" dir="auto">' + esc(it.title) + "</h3>" +
          '<p class="art-sum" dir="rtl" lang="ar">' + esc(it.summary_ar) + "</p>" +
          note +
          '<a class="art-link" href="' + esc(it.url) + '" target="_blank" rel="noopener noreferrer">' + esc(L.read) + " ↗</a>" +
          '<dl class="art-cred">' + cred + "</dl>" +
        "</article>"
      );
    });
    return out.join("");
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
    esc: esc,
    allowedLicence: ALLOWED_LICENCE
  };
})();
