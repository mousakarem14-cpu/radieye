/* Search index over data.json and content/feed.json, built and queried off the main
   thread. Arabic is normalised before matching, and English abbreviations are expanded,
   so "pe" finds "pulmonary embolism" and "قلب" finds the heart whether or not the
   hamza or the taa marbuta was typed. Nothing here touches the DOM. */
/* the Arabic synonyms and the dictionary wording, generated from js/ar-dicts.js */
importScripts("./ar-alias.js");
var AR_MARKS = /[\u064B-\u0652\u0670\u0640\u06D6-\u06ED]/g;
var AR_ALEF = /[\u0622\u0623\u0625\u0671]/g;

function norm(s) {
  if (s === null || s === undefined) return "";
  var x = String(s).toLowerCase();
  x = x.replace(AR_MARKS, "");
  x = x.replace(AR_ALEF, "\u0627").replace(/\u0649/g, "\u064A").replace(/\u0629/g, "\u0647");
  x = x.replace(/[\u200B-\u200F\u202A-\u202E]/g, "");
  return x.replace(/\s+/g, " ").trim();
}

/* abbreviation -> the words a student may have meant */
var ABBR = {
  pe: "pulmonary embolism", ctpa: "ct pulmonary angiography", sbo: "small bowel obstruction",
  mca: "middle cerebral artery", cxr: "chest x-ray", us: "ultrasound",
  ctr: "cardiothoracic ratio", cobb: "cobb angle", ap: "anteroposterior", pa: "posteroanterior"
};

var index = null;
var loading = null;

function entry(title, ar, section, key, extra) {
  return { t: title, a: ar || "", sec: section, key: key,
    hay: norm([title, ar, section, extra].filter(Boolean).join(" ")) };
}

function build() {
  if (index) return Promise.resolve(index);
  if (loading) return loading;
  loading = Promise.all([
    fetch("../data.public.json", { cache: "force-cache" }).then(function (r) { if(!r.ok)self.postMessage({type:"err",m:"data "+r.status}); return r.json(); }).catch(function (e) { self.postMessage({type:"err",m:"data "+e}); return null; }),
    fetch("../content/feed.json", { cache: "force-cache" }).then(function (r) { if(!r.ok)self.postMessage({type:"err",m:"feed "+r.status}); return r.json(); }).catch(function (e) { self.postMessage({type:"err",m:"feed "+e}); return null; })
  ]).then(function (res) {
    var data = res[0] || {}, feed = res[1] || {};
    DATA = data; FEED = feed;
    var rows = [];
    (data.ORGANS || []).forEach(function (o) {
      var ar = typeof o.ar === "string" ? o.ar : (o.ar && o.ar.en) || null;
      /* v242: the Arabic a student actually types, from the dictionary's own tables:
         AR_ALIAS holds the synonyms (الدماغ for المخ) and AR_TERMS the Unified Medical
         Dictionary wording, so a synonym or a phrase like عضلة القلب reaches the organ. */
      var aliases = (self.AR_ALIAS && self.AR_ALIAS[o.id]) || [];
      var term = (self.AR_TERMS && self.AR_TERMS[o.id]) || null;
      var arMore = aliases.concat(term ? [term.label, term.dict, term.en] : []).filter(Boolean).join(" ");
      rows.push(entry(o.en, ar, "Organ", "organ:" + o.id,
        [o.sum_en, o.short_summary, o.ct_en, o.xr_en, o.mr_en, o.us_en, typeof o.ar === "string" ? o.ar : "", arMore].join(" ")));
      if (o.q && o.q.text) rows.push(entry(o.q.text, null, "Question", "organ:" + o.id, ""));
      if (o.q2 && o.q2.text) rows.push(entry(o.q2.text, null, "Question", "organ:" + o.id, ""));
    });
    (data.CASES || []).forEach(function (c, i) {
      rows.push(entry(c.title, null, "Case", "case:" + i, [c.finding, c.pearl, c.caption].join(" ")));
    });
    Object.keys(data.TOPICS || {}).forEach(function (k) {
      var v = data.TOPICS[k] || {};
      rows.push(entry((v && v.en) || k, (v && v.ar) || null, "Topic", "topic:" + k, (v && v.sum) || ""));
    });
    Object.keys(data.EX || {}).forEach(function (k) {
      var v = data.EX[k] || {};
      if (v && v.title) rows.push(entry(v.title, null, "Positioning", "tool:positioning", v.summary_en || ""));
    });
    var articles = feed.articles || feed.items || (Array.isArray(feed) ? feed : []);
    (articles || []).forEach(function (a, i) {
      if (!a || typeof a !== "object") return;
      rows.push(entry(a.title || a.t || "", a.title_ar || a.summary_ar || null, "Article", "article:" + i,
        [a.summary_en, a.summary_ar, a.summary, a.excerpt, a.topic, a.topic_ar].filter(Boolean).join(" ")));
    });
    var ladders = feed.ladders || [];
    (ladders || []).forEach(function (l, i) {
      if (!l || typeof l !== "object") return;
      rows.push(entry(l.title || l.name || "", null, "Ladder", "ladder:" + i, l.summary || ""));
    });
    index = rows.filter(function (r) { return r.t || r.a; });
    return index;
  });
  return loading;
}

function expand(q) {
  var tokens = norm(q).split(" ").filter(Boolean);
  var forms = [norm(q)];
  tokens.forEach(function (t) {
    if (ABBR[t]) forms.push(norm(ABBR[t]));
    var bare = t.replace(/s$/, "");
    if (bare !== t && bare.length > 2) forms.push(bare);
  });
  return forms;
}

function query(q) {
  var forms = expand(q).filter(function (f) { return f.length > 1; });
  if (!forms.length) return [];
  var scored = [];
  for (var i = 0; i < index.length; i++) {
    var r = index[i], score = 0;
    for (var f = 0; f < forms.length; f++) {
      var at = r.hay.indexOf(forms[f]);
      if (at < 0) continue;
      score += at === 0 ? 6 : (r.hay.charAt(at - 1) === " " ? 4 : 2);
      if (norm(r.t) === forms[f]) score += 6;
    }
    if (score > 0) scored.push({ r: r, s: score });
  }
  scored.sort(function (a, b) { return b.s - a.s; });
  var seen = {}, out = [];
  for (var k = 0; k < scored.length && out.length < 8; k++) {
    var key = scored[k].r.sec + "|" + scored[k].r.t;
    if (seen[key]) continue;
    seen[key] = 1;
    out.push({ t: scored[k].r.t, a: scored[k].r.a, sec: scored[k].r.sec, key: scored[k].r.key });
  }
  return out;
}


/* =====================================================================
   v306: the answer layer.

   A hit says "this page is about the query". An answer says what the page
   says, in the page's own words, with that page under the sentence. Every
   passage below is a sentence the site itself prints, kept with the page it
   is printed on and the licence that covers it.

   What may be quoted is decided by the licence, not by the topic. The site's
   own text is quotable; Radiopaedia is CC BY-NC-SA 3.0 and appears only as a
   link, so no passage is ever built from its pages. A query the passages do
   not cover gets a refusal and links, never a sentence no source carries.
   ===================================================================== */

var DATA = null, FEED = null;
var ARNAME = {};          /* a normalised Arabic name or synonym -> the organ it names */
var PASS = [], PASSBUILT = false;   /* the quotable sentences, built once per data load */
var SRC = {};             /* id -> the page a sentence came from */
var LINK = [];            /* outside pages: linked, never quoted */
var STOP = {the:1,of:1,and:1,a:1,an:1,to:1,in:1,on:1,for:1,is:1,are:1,was:1,were:1,be:1,it:1,its:1,
  this:1,that:1,these:1,those:1,with:1,by:1,as:1,at:1,or:1,from:1,what:1,which:1,who:1,whom:1,
  how:1,why:1,when:1,where:1,does:1,do:1,can:1,could:1,should:1,would:1,will:1,has:1,have:1,had:1,
  not:1,no:1,about:1,into:1,than:1,then:1,there:1,their:1,they:1,you:1,your:1,i:1,we:1,my:1,
  \u0641\u064A:1, \u0645\u0646:1, \u0645\u0627:1, \u0647\u0648:1, \u0647\u064A:1, \u0639\u0646:1,
  \u0639\u0644\u064A:1, \u0648:1, \u0627\u0648:1, \u0623\u0648:1, \u0627\u0644\u0649:1, \u0625\u0644\u0649:1,
  \u0627\u0644\u062A\u064A:1, \u0627\u0644\u0630\u064A:1, \u0647\u0644:1, \u0644\u0645\u0627\u0630\u0627:1,
  \u0643\u064A\u0641:1, \u0645\u062A\u0649:1, \u0627\u064A\u0646:1, \u0623\u064A\u0646:1, \u0645\u0639:1,
  \u0643\u0645:1, \u0639\u0644\u0649:1, \u0627\u0646:1, \u0623\u0646:1};

/* the page a sentence is printed on, as a link a student can open and share */
function pageUrl(hash) {
  try { return new URL("../index.html" + hash, self.location.href).href; }
  catch (e) { return "../index.html" + hash; }
}

function addSrc(id, title, url, lic, kind, sec, tAr) {
  /* t_ar is the title the site itself carries in Arabic, empty when it has none: the panel shows
     it in Arabic and falls back to the title the data does have, never to a name made up here */
  if (!SRC[id]) SRC[id] = { t: title, t_ar: tAr || "", url: url, lic: lic, kind: kind || "organ", sec: sec || "" };
  return id;
}

/* a sentence, kept only if it is long enough to stand on its own */
function addSent(text, srcId, sec, lang) {
  var str = String(text === null || text === undefined ? "" : text).replace(/\s+/g, " ").trim();
  if (!str) return;
  var parts = splitSents(str);
  for (var i = 0; i < parts.length; i++) {
    var s = parts[i];
    if (s.length < 25 || s.length > 420) continue;
    if (s.split(" ").length < 4) continue;
    PASS.push({ t: s, src: srcId, sec: sec || "", lang: lang || "en", h: norm(s) });
  }
}

/* no lookbehind: the splitter has to run on the phones this site is read on */
function splitSents(str) {
  var out = [], buf = "", s = String(str).replace(/\s+/g, " ").trim();
  for (var i = 0; i < s.length; i++) {
    var ch = s.charAt(i);
    buf += ch;
    if (ch === "." || ch === "!" || ch === "?" || ch === "\u061F" || ch === "\u06D4") {
      var nx = s.charAt(i + 1);
      if (nx === "" || nx === " ") { out.push(buf.trim()); buf = ""; }
    }
  }
  if (buf.trim()) out.push(buf.trim());
  return out;
}

function buildPassages(data, feed) {
  if (PASSBUILT) return;
  PASS = []; SRC = {}; LINK = []; PASSBUILT = true;
  var OWN = "RadiEye's own text";
  ARNAME = {};
  (data.ORGANS || []).forEach(function (o) {
    var arName = typeof o.ar === "string" ? o.ar : ((o.ar && o.ar.en) || "");
    var id = addSrc("organ:" + o.id, o.en || o.id, pageUrl("#/organ/" + encodeURIComponent(o.id)), OWN, "organ", "Organ sheet", arName);
    /* the Arabic the student types: the organ's own name, the dictionary's synonyms and wording */
    var aliases = ((self.AR_ALIAS && self.AR_ALIAS[o.id]) || []).slice();
    var term = self.AR_TERMS && self.AR_TERMS[o.id];
    if (typeof o.ar === "string") aliases.push(o.ar);
    else if (o.ar && o.ar.en) aliases.push(o.ar.en);
    if (term) { aliases.push(term.label, term.dict); }
    aliases.forEach(function (n) { if (n) ARNAME[norm(n)] = o.id; });
    addSent(o.sum_en, id, "Organ sheet");
    addSent(o.xr_en, id, "Organ sheet \u00b7 X-ray");
    addSent(o.ct_en, id, "Organ sheet \u00b7 CT");
    if (o.q && o.q.exp) addSent(o.q.exp, id, "Organ sheet \u00b7 answer");
    if (o.q2 && o.q2.exp) addSent(o.q2.exp, id, "Organ sheet \u00b7 answer");
  });
  (data.CASES || []).forEach(function (c, i) {
    var id = addSrc("case:" + i, c.title || ("Case " + (i + 1)),
      pageUrl("#/case/" + encodeURIComponent(c.title || "")), OWN, "case", "Clinical case", c.title_ar || "");
    addSent(c.finding, id, "Clinical case \u00b7 finding");
    addSent(c.normalCompare, id, "Clinical case \u00b7 normal for comparison");
    addSent(c.pearl, id, "Clinical case \u00b7 teaching point");
  });
  Object.keys(data.TOPICS || {}).forEach(function (k) {
    var v = data.TOPICS[k] || {};
    var id = addSrc("topic:" + k, v.name || k, pageUrl("#/topic/" + encodeURIComponent(k)), OWN, "topic", "Topic", v.ar || "");
    addSent(v.summary, id, "Topic");
    addSent(v.notes, id, "Topic \u00b7 notes");
  });
  var arts = (feed && (feed.articles || feed.items)) || [];
  arts.forEach(function (a) {
    if (!a || typeof a !== "object" || a.status !== "editorially_checked") return;
    /* an item that points at someone else's work where no licence was established is a link, not text */
    if (/^external source/i.test(a.licence || "")) return;
    var id = addSrc("article:" + a.id, a.title || a.id, pageUrl("#/read/" + encodeURIComponent(a.id)),
      a.licence ? ("Licence: " + a.licence) : OWN, "article", "Article", a.title_ar || "");
    addSent(a.summary_en, id, "Article \u00b7 summary");
    addSent(a.summary_ar, id, "Article \u00b7 Arabic summary", "ar");
    (a.body || []).forEach(function (b) {
      if (!b || typeof b !== "object") return;
      if (b.p) addSent(b.p, id, "Article");
      if (b.list && b.list.length) addSent(b.list.join(" "), id, "Article \u00b7 list");
    });
  });
  /* outside pages: linked under the answer, never quoted */
  ((feed && feed.references) || []).forEach(function (r) {
    if (!r || !r.url) return;
    LINK.push({ t: r.title || r.url, url: r.url, lic: r.licence || "", use: r.use || "link only",
      organ: r.organ || "", pub: r.publisher || "" });
  });
  var les = (feed && feed.organLessons) || {};
  Object.keys(les).forEach(function (oid) {
    if (!les[oid]) return;
    LINK.push({ t: oid.replace(/_/g, " ") + " \u00b7 lesson", url: les[oid], lic: "outside link", use: "link only",
      organ: oid, pub: hostOf(les[oid]) });
  });
}

function hostOf(u) { try { return new URL(u).hostname.replace(/^www\./, ""); } catch (e) { return ""; } }

/* the query's own words: abbreviations expanded, stop words dropped */
function qterms(q) {
  var raw = norm(q).split(" ").filter(Boolean), terms = [];
  raw.forEach(function (w) {
    if (STOP[w] || w.length < 2) return;
    var exp = ABBR[w] ? norm(ABBR[w]).split(" ") : [w];
    exp.forEach(function (x) { if (x.length > 1 && terms.indexOf(x) < 0) terms.push(x); });
  });
  return terms;
}

function hitsTerm(hay, term) {
  if (hay.indexOf(term) < 0) return false;
  /* a short latin word has to start a word: "pe" must not be found inside "pectoral" */
  if (!/^[a-z0-9]/.test(term) || term.length >= 5) return true;
  var i = hay.indexOf(term);
  while (i >= 0) {
    if (i === 0 || !/[a-z0-9]/.test(hay.charAt(i - 1))) return true;
    i = hay.indexOf(term, i + 1);
  }
  return false;
}

function sameSentence(a, b) {
  if (!a || !b) return false;
  if (a === b) return true;
  var x = norm(a), y = norm(b);
  return x === y || (x.length > 40 && y.indexOf(x) >= 0) || (y.length > 40 && x.indexOf(y) >= 0);
}

function answer(q) {
  var terms = qterms(q);
  var phrase = terms.join(" ");
  var scored = [], named = null;
  if (terms.length) {
    /* how common each word is across the site's own sentences. The word that is rare here is the
       one the question is really about, so it has to be in the sentence: a page about chest
       radiographs is not an answer to a question about radiation dose because both say "chest". */
    var df = {};
    terms.forEach(function (t) {
      var n = 0;
      for (var i = 0; i < PASS.length; i++) if (hitsTerm(PASS[i].h, t)) n++;
      df[t] = n;
    });
    var rare = terms.filter(function (t) { return df[t] > 0 && df[t] <= Math.max(6, PASS.length * 0.12); });
    /* the page named for the thing asked about: by its English title or by the Arabic name typed */
    terms.forEach(function (t) {
      if (named) return;
      if (ARNAME[t]) { named = "organ:" + ARNAME[t]; return; }
      Object.keys(SRC).forEach(function (id) {
        if (named || id.indexOf("organ:") !== 0) return;
        var st = norm(SRC[id].t || "");
        if (st && (st === phrase || st === terms[0])) named = id;
      });
    });
    for (var i = 0; i < PASS.length; i++) {
      var p = PASS[i], m = 0, missedRare = false;
      for (var j = 0; j < terms.length; j++) {
        var ok = hitsTerm(p.h, terms[j]);
        if (ok) m++;
        else if (rare.indexOf(terms[j]) >= 0) missedRare = true;
      }
      if (missedRare) continue;
      var cov = m / terms.length;
      if (cov < (terms.length === 1 ? 1 : (terms.length >= 3 ? 0.6 : 0.6))) continue;
      var s = cov;
      if (terms.length > 1 && p.h.indexOf(phrase) >= 0) s += 0.5;
      var st = norm((SRC[p.src] || {}).t || "");
      if (st && terms.some(function (x) { return st.indexOf(x) >= 0; })) s += 0.15;
      /* "brain", "heart", "liver": the page named for the thing asked about answers first */
      if (st && (st === phrase || st === terms[0])) s += 0.6;
      scored.push({ p: p, s: s });
    }
  }
  scored.sort(function (a, b) { return b.s - a.s; });
  var picked = [], perSrc = {}, srcOrder = [], MAXS = 4, MAXPER = 2, MAXSRC = 3;
  for (var k = 0; k < scored.length && picked.length < MAXS; k++) {
    var cand = scored[k].p;
    if ((perSrc[cand.src] || 0) >= MAXPER) continue;
    if (srcOrder.length >= MAXSRC && srcOrder.indexOf(cand.src) < 0) continue;
    var dup = false;
    for (var d = 0; d < picked.length; d++) if (sameSentence(picked[d].t, cand.t)) { dup = true; break; }
    if (dup) continue;
    picked.push(cand);
    perSrc[cand.src] = (perSrc[cand.src] || 0) + 1;
    if (srcOrder.indexOf(cand.src) < 0) srcOrder.push(cand.src);
  }
  /* the page named for the thing asked about answers first with what it says that organ is,
     even when the sentence never repeats the word: "brain" is answered by the brain sheet */
  if (named) {
      for (var n = 0; n < PASS.length; n++) {
        if (PASS[n].src === named && PASS[n].sec === "Organ sheet") {
          var already = picked.some(function (x) { return sameSentence(x.t, PASS[n].t); });
          if (!already) {
            picked.unshift(PASS[n]);
            if (srcOrder.indexOf(named) < 0) srcOrder.unshift(named);
            if (picked.length > MAXS) picked.pop();
          }
          break;
        }
      }
  }
  /* outside pages that belong to what the answer is about: shown as links, never as text */
  var links = [];
  if (terms.length) {
    LINK.forEach(function (l) {
      if (links.length >= 3) return;
      var org = "organ:" + l.organ;
      var wanted = srcOrder.indexOf(org) >= 0;
      var lt = norm(l.t || "");
      var byName = terms.some(function (x) { return lt.indexOf(x) >= 0; });
      if (wanted || byName) links.push(l);
    });
  }
  var sources = srcOrder.map(function (id) {
    var s = SRC[id] || {};
    return { id: id, t: s.t || "", t_ar: s.t_ar || "", kind: s.kind || "", url: s.url || "", lic: s.lic || "", sec: s.sec || "" };
  });
  return {
    ok: picked.length > 0,
    q: q,
    terms: terms,
    sentences: picked.map(function (p) {
      return { t: p.t, sec: p.sec, lang: p.lang, src: srcOrder.indexOf(p.src) };
    }),
    sources: sources,
    links: links
  };
}

/* a refusal still shows somewhere to go: the nearest pages the hits already name */
function nearest(hits) {
  var out = [], seen = {};
  (hits || []).forEach(function (h) {
    var k = (h && h.key) || "", sid = null;
    if (/^(organ|case|topic):/.test(k)) sid = k;
    else if (/^article:/.test(k)) {
      var i = parseInt(k.slice(8), 10), a = ((FEED && FEED.articles) || [])[i];
      if (a && a.id) sid = "article:" + a.id;
    }
    var s = sid && SRC[sid];
    if (s && !seen[sid]) { seen[sid] = 1; out.push({ t: s.t, url: s.url, sec: s.sec, lic: s.lic }); }
  });
  return out.slice(0, 3);
}

self.onmessage = function (e) {
  var d = e.data || {};
  if (d.type !== "query") return;
  build().then(function () {
    buildPassages(DATA || {}, FEED || {});
    var ans = null, hits = query(d.q);
    try { ans = answer(d.q); } catch (err) { ans = null; }
    if (ans && !ans.ok) ans.nearest = nearest(hits);
    self.postMessage({ type: "hits", q: d.q, hits: hits, ans: ans });
  }).catch(function () {
    self.postMessage({ type: "hits", q: d.q, hits: [], ans: null });
  });
};
