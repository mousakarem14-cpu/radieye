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
    fetch("../data.json", { cache: "force-cache" }).then(function (r) { if(!r.ok)self.postMessage({type:"err",m:"data "+r.status}); return r.json(); }).catch(function (e) { self.postMessage({type:"err",m:"data "+e}); return null; }),
    fetch("../content/feed.json", { cache: "force-cache" }).then(function (r) { if(!r.ok)self.postMessage({type:"err",m:"feed "+r.status}); return r.json(); }).catch(function (e) { self.postMessage({type:"err",m:"feed "+e}); return null; })
  ]).then(function (res) {
    var data = res[0] || {}, feed = res[1] || {};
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

self.onmessage = function (e) {
  var d = e.data || {};
  if (d.type === "query") {
    build().then(function () {
      self.postMessage({ type: "hits", q: d.q, hits: query(d.q) });
    }).catch(function () {
      self.postMessage({ type: "hits", q: d.q, hits: [] });
    });
  }
};
