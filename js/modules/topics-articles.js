/* Topics and Articles: isolated reader controllers over the existing app shell and data loader. */
(function (root) {
  "use strict";
  function create(deps) {
  /* ---------- Topics and Articles -------------------------------------------
     Reading, on the same page as the body: the topic can put its region on the
     model, the article opens with its source and licence. No second renderer. */
  var TOPIC_REGION = deps.TOPIC_REGION;
  function data() { return deps.getData() || {}; }
  var moduleBound = false;
  var topicId = "", artId = "", feedCache = null;

  function topics() {
    var t = (data() && data().TOPICS) || {};
    return Object.keys(t).map(function (k) { return { id: k, d: t[k] }; });
  }

  /* The full page a topic carries when the feed has one. Same shape app.html draws:
     h, p and list blocks, then the Sources line. A block type neither side draws is
     refused by scripts/validate-feed.mjs, so nothing here has to guess what to do with it.
     The landing does not always have the sections in memory yet, so the first card that
     needs one fetches the feed once and draws again. */
  var topicSections = null, sectionsLoading = false;
  function loadTopicSections(cb) {
    if (window.RADIEYE_TOPIC_SECTIONS) { topicSections = window.RADIEYE_TOPIC_SECTIONS; cb(); return; }
    if (sectionsLoading) return;
    sectionsLoading = true;
    fetch("./content/feed.json", { cache: "force-cache" })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (f) { topicSections = (f && f.topicSections) || {}; sectionsLoading = false; cb(); })
      .catch(function () { topicSections = {}; sectionsLoading = false; });
  }
  function topicPage(id) {
    var all = window.RADIEYE_TOPIC_SECTIONS || topicSections || {};
    var sec = all[id];
    if (!sec) return "";
    var out = "";
    (sec.sections || []).forEach(function (b) {
      if (!b) return;
      if (b.h) out += "<p><b>" + deps.esc(b.h) + "</b></p>";
      if (b.p) out += "<p>" + deps.esc(b.p) + "</p>";
      if (b.list && b.list.length) out += '<ul class="small" style="margin:6px 0 6px 18px">' +
        b.list.map(function (x) { return "<li>" + deps.esc(x) + "</li>"; }).join("") + "</ul>";
    });
    if (sec.refs && sec.refs.length) {
      out += '<p class="small" style="opacity:.75;margin:10px 0 0">Sources</p>';
      out += sec.refs.map(function (r) {
        return '<div class="linkrow"><a href="' + deps.esc(r.url) + '" target="_blank" rel="noopener">' + deps.esc(r.label) + "</a></div>";
      }).join("");
    }
    return out;
  }

  function renderTopics() {
    var body = deps.$("dbody"), a = deps.api();
    if (!body) return;
    var list = topics();
    if (!list.length) { body.innerHTML = '<p class="dnote">Loading the topics…</p>'; return; }
    if (topicId) {
      var t = list.filter(function (x) { return x.id === topicId; })[0];
      if (t) {
        var meshes = TOPIC_REGION[t.id] || [];
        var page = topicPage(t.id);
        var html = '<div class="drow"><b>' + deps.esc(t.d.name) + "</b>" +
          '<span class="sub">' + deps.esc(t.d.summary || "") + "</span>" +
          (!page && t.d.notes ? '<span class="sub">' + deps.esc(t.d.notes) + "</span>" : "") +
          (meshes.length ? '<button type="button" data-topicregion="1">Show this region on the model</button>' : "") +
          '<button type="button" data-topicback="1">All topics</button></div>';
        html += page;
        (t.d.links || []).forEach(function (l) {
          html += '<p class="labcred"><a href="' + deps.esc(l.url) + '" target="_blank" rel="noopener">' + deps.esc(l.label || l.url) + "</a></p>";
        });
        html += '<p class="dnote">Reading only. Where a topic names a region, the button puts that region on the one model so the words and the body are on the same screen.</p>';
        body.innerHTML = html;
        var rg = body.querySelector("[data-topicregion]");
        if (rg) rg.onclick = function () { var m = TOPIC_REGION[t.id] || []; if (m.length && a && a.selectMany) a.selectMany(m); };
        var bk = body.querySelector("[data-topicback]");
        if (bk) bk.onclick = function () { topicId = ""; renderTopics(); };
        if (!page) loadTopicSections(function () { if (topicId) renderTopics(); });
        return;
      }
      topicId = "";
    }
    body.innerHTML = '<p class="dsel">' + list.length + " topics. Tap one to read it, and where it names a region, to put that region on the model.</p>" +
      '<div class="dlist">' + list.map(function (t) {
        return '<div class="drow"><b>' + deps.esc(t.d.name) + "</b>" +
          '<span class="sub">' + deps.esc(t.d.summary || "") + "</span>" +
          '<button type="button" data-topic="' + deps.esc(t.id) + '">Read</button></div>';
      }).join("") + "</div>";
    body.querySelectorAll("[data-topic]").forEach(function (b) {
      b.onclick = function () { topicId = b.getAttribute("data-topic"); renderTopics(); };
    });
  }

  function openTopics() {
    var a = deps.api();
    if (!a) return;
    topicId = "";
    document.body.classList.add("tool");
    deps.measureBar();
    if (!moduleBound) { moduleBound = true; addEventListener("resize", deps.measureBar); }
    var t = deps.$("dtitle");
    if (t) t.textContent = "Topics";
    var c = deps.$("dclose");
    if (c) c.onclick = deps.close;
    renderTopics();
    deps.loadEx().then(renderTopics);
    requestAnimationFrame(function () { if (a && a.reframe) a.reframe(); });
  }


  /* The article body is a list of typed blocks, not prose: {p}, {h}, {list}, {img}, {video},
     {links}, {telegram}, {postlink}. Render each one instead of coercing the array. */
  function blocksHtml(blocks) {
    if (!blocks) return "";
    if (typeof blocks === "string") return '<span class="sub">' + deps.esc(blocks) + "</span>";
    return blocks.map(function (b) {
      if (!b || typeof b !== "object") return "";
      if (b.h) return '<b style="display:block;margin:6px 0 0">' + deps.esc(b.h) + "</b>";
      if (b.p) return '<span class="sub">' + deps.esc(b.p) + "</span>";
      if (b.list && b.list.length) return '<ul class="sub" style="margin:4px 0 0;padding-inline-start:18px">' +
        b.list.map(function (li) { return "<li>" + deps.esc(li) + "</li>"; }).join("") + "</ul>";
      if (b.img) return '<span class="sub">Image: ' + deps.esc(b.img.alt || "") + (b.img.caption ? " - " + deps.esc(b.img.caption) : "") + "</span>";
      if (b.video) return '<p class="labcred"><a href="https://www.youtube.com/watch?v=' + deps.esc(b.video.id) + '" target="_blank" rel="noopener">Video: ' + deps.esc(b.video.title || b.video.id) + "</a></p>";
      if (b.links && b.links.length) return '<p class="labcred">' + b.links.map(function (l) {
        return '<a href="' + deps.esc(l.url) + '" target="_blank" rel="noopener">' + deps.esc(l.label || l.url) + "</a>";
      }).join(" · ") + "</p>";
      if (b.telegram) return '<p class="labcred">Telegram post ' + deps.esc(b.telegram) + "</p>";
      if (b.postlink) return '<p class="labcred">Telegram post ' + deps.esc(b.postlink) + "</p>";
      return "";
    }).join("");
  }

  /* v242: an item that points at someone else's work where no licence could be established.
     It opens as an outbound link with a plain line saying it is not ours, and it never shows an
     author name borrowed from the channel. */
  var EXTERNAL_LIC = /^external source/i;

  function approvedArticles() {
    if (!feedCache) return [];
    return (feedCache.articles || []).filter(function (x) { return x && x.status === "editorially_checked"; });
  }

  /* One function decides the review state for every surface, so the landing page and the app cannot
     say two different things about the same item. Three states, because two would lie:
       clinical  - a named clinician signed it: clinical_review.date AND clinical_review.reviewers
       editorial - an editorial pass only (links, licences, images): says what was done and what was not
       none      - nothing recorded: pending clinical review
     The old single reviewed_on date recorded an editorial pass with reviewers: null, and reading that
     date as a sign-off is exactly how a site ends up claiming a review it never had. */
  function reviewState(x) {
    var cr = x && x.clinical_review, ec = x && x.editorial_check;
    var names = cr && Array.isArray(cr.reviewers) ? cr.reviewers.filter(Boolean) : [];
    if (cr && cr.date && names.length) return { state: "clinical", label: "Reviewed by " + names.join(", ") + " · " + cr.date };
    if (ec && ec.date) return { state: "editorial", label: "Editorially checked " + ec.date + " · not yet reviewed by a clinician" };
    return { state: "none", label: "Pending clinical review" };
  }
  function reviewBadge(x) {
    var s = reviewState(x);
    return '<span class="rvbadge ' + s.state + '">' + deps.esc(s.label) + "</span>";
  }

  function renderArticles() {
    var body = deps.$("dbody");
    if (!body) return;
    if (!feedCache) {
      body.innerHTML = '<p class="dnote">Loading the articles…</p>';
      fetch("./content/feed.json", { cache: "force-cache" }).then(function (r) { return r.json(); })
        .then(function (d) { feedCache = d || {}; renderArticles(); })
        .catch(function () { feedCache = {}; renderArticles(); });
      return;
    }
    var list = approvedArticles();
    if (artId) {
      var one = list.filter(function (x) { return x.id === artId; })[0];
      if (one) {
        var ext = EXTERNAL_LIC.test(one.licence || "");
        var extHttps = ext && /^https:\/\//i.test(one.url || "");
        var html = '<div class="drow"><b>' + deps.esc(one.title) + "</b>" + reviewBadge(one) +
          '<span class="sub">' + deps.esc([one.topic, one.date, one.reading_minutes ? one.reading_minutes + " min" : ""].filter(Boolean).join(" · ")) + "</span>" +
          (one.summary_en ? '<span class="sub">' + deps.esc(one.summary_en) + "</span>" : "") +
          (ext
            ? (one.summary_ar ? '<span class="sub" dir="rtl" lang="ar">' + deps.esc(one.summary_ar) + "</span>" : "") +
              '<p class="dnote">External source: this links to work published elsewhere. It was not written for RadiEye and is not hosted here.</p>' +
              (extHttps ? '<a class="art-link" href="' + deps.esc(one.url) + '" target="_blank" rel="noopener noreferrer">Open the source \u2197</a>' : "")
            : blocksHtml(one.body)) +
          '<button type="button" data-artback="1">All articles</button></div>' +
          '<p class="labcred">' + deps.esc(one.source || "") + (one.licence ? " · " + deps.esc(one.licence) : "") + "</p>";
        body.innerHTML = html;
        var bk = body.querySelector("[data-artback]");
        if (bk) bk.onclick = function () { artId = ""; renderArticles(); };
        return;
      }
      artId = "";
    }
    body.innerHTML = '<p class="dsel">' + list.length + " articles that passed an editorial check, each with its own source and licence. None is clinically reviewed yet.</p>" +
      '<div class="dlist">' + list.map(function (x) {
        return '<div class="drow"><b>' + deps.esc(x.title) + "</b>" + reviewBadge(x) +
          '<span class="sub">' + deps.esc([x.topic, x.reading_minutes ? x.reading_minutes + " min" : ""].filter(Boolean).join(" · ")) + "</span>" +
          '<button type="button" data-art="' + deps.esc(x.id) + '">Read</button></div>';
      }).join("") + "</div>";
    body.querySelectorAll("[data-art]").forEach(function (b) {
      b.onclick = function () { artId = b.getAttribute("data-art"); renderArticles(); };
    });
  }

  function openArticles() {
    var a = deps.api();
    if (!a) return;
    artId = "";
    document.body.classList.add("tool");
    deps.measureBar();
    if (!moduleBound) { moduleBound = true; addEventListener("resize", deps.measureBar); }
    var t = deps.$("dtitle");
    if (t) t.textContent = "Articles";
    var c = deps.$("dclose");
    if (c) c.onclick = deps.close;
    renderArticles();
    requestAnimationFrame(function () { if (a && a.reframe) a.reframe(); });
  }


  root.RadiEyeTopicsHelpers = Object.freeze({ topics: topics, reviewBadge: reviewBadge });
  return Object.freeze({
    getTopics: topics,
    reviewBadge: reviewBadge,
    topics: { open: openTopics, close: deps.close, render: renderTopics },
    articles: { open: openArticles, close: deps.close, render: renderArticles },
    openAt: function (kind, id) {
      if (kind === "article") { openArticles(); artId = id || ""; renderArticles(); return true; }
      if (kind === "topic") { openTopics(); topicId = id || ""; renderTopics(); return true; }
      return false;
    }
  });
  }
  root.RadiEyeTopicsArticlesModule = Object.freeze({ create: create });
})(window);
