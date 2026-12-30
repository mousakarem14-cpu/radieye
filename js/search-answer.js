/* RadiEye search answer (v306).
 *
 * The search worker already ranks the site's own pages. This puts the sentence the page
 * says under the box, in the page's own words, with the page under the sentence, and
 * refuses to answer at all when no permitted source carries the sentence. It draws no
 * claim of its own: the only words on screen are the source's words, the source's name
 * and its licence.
 *
 * A source link is a real link to the page the sentence is printed on, and a tap opens
 * that page here instead of reloading the site; the href stays usable when the panel
 * cannot open, and when the link is copied or shared.
 */
(function () {
  "use strict";

  var L = {
    en: {
      answer: "Answer",
      from: "quoted from RadiEye's own pages",
      sources: "Sources",
      more: "Read more outside RadiEye (link only)",
      none: "No source",
      nearest: "Nearest pages",
      nonebody: "RadiEye's own pages do not carry a passage that answers this, so nothing is quoted here. The nearest pages are listed below.",
      note: "Quoted word for word from the pages listed. RadiEye's own text is an educational draft, not yet reviewed by a clinical expert.",
      open: "Open the page"
    },
    ar: {
      answer: "الإجابة",
      from: "مقتبسة من صفحات RadiEye نفسها",
      sources: "المصادر",
      more: "للاستزادة خارج RadiEye (رابط فقط)",
      none: "لا يوجد مصدر",
      nearest: "أقرب الصفحات",
      nonebody: "لا توجد في صفحات RadiEye فقرة تجيب عن هذا السؤال، لذلك لا يُقتبس هنا شيء. أقرب الصفحات في القائمة أسفل.",
      note: "مقتبسة حرفيًا من الصفحات المذكورة. نص RadiEye مسودة تعليمية لم يراجعها بعد مختص.",
      open: "افتح الصفحة"
    }
  };

  /* the kind of page a source is, said in the language the panel is reading */
  var KIND = {
    organ: { en: "Organ sheet", ar: "\u0639\u0631\u0636 \u0627\u0644\u0639\u0636\u0648" },
    article: { en: "Article", ar: "\u0645\u0642\u0627\u0644" },
    case: { en: "Clinical case", ar: "\u062D\u0627\u0644\u0629 \u0633\u0631\u064A\u0631\u064A\u0629" },
    topic: { en: "Topic", ar: "\u0645\u0648\u0636\u0648\u0639" }
  };
  /* the licence stays the string the site's own data carries; only its label is translated */
  function licence(s, ar) {
    var v = s || "";
    if (!ar) return v;
    if (v === "RadiEye's own text") return "\u0646\u0635 RadiEye";
    var m = /^Licence:\s*(.+)$/.exec(v);
    if (m) return "\u0627\u0644\u062A\u0631\u062E\u064A\u0635: " + m[1];
    return v;
  }
  /* a source is named in Arabic when the site's data has an Arabic title, and in the title it does
     have when it does not: nothing is translated or invented here */
  function srcTitle(s, ar) { return (ar && s.t_ar) ? s.t_ar : s.t; }
  function srcMeta(s, ar) {
    if (!ar) return [s.sec, s.lic].filter(Boolean).join(" \u00b7 ");
    var k = KIND[s.kind] || null;
    return [k ? k.ar : "", licence(s.lic, true)].filter(Boolean).join(" \u00b7 ");
  }

  function isAr() {
    return document.documentElement.dir === "rtl" || document.documentElement.lang === "ar";
  }
  function words() { return isAr() ? L.ar : L.en; }
  function el(tag, cls, txt) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (txt !== undefined && txt !== null) n.textContent = txt;
    return n;
  }
  function clear() {
    var box = document.getElementById("ans");
    if (!box) return;
    box.replaceChildren();
    box.hidden = true;
  }

  /* the page kind and id a link carries, so a tap can open the page in place */
  function pageOf(url) {
    var m = /#\/(organ|read|case|topic)\/(.+)$/.exec(url || "");
    if (!m) return null;
    return { kind: m[1], id: decodeURIComponent(m[2]) };
  }

  function linkFor(url, label, cls) {
    var a = el("a", cls || "", label);
    a.href = url;
    var p = pageOf(url);
    if (p) {
      a.setAttribute("data-page", p.kind + ":" + p.id);
      a.setAttribute("aria-label", label + " — " + words().open);
    } else {
      a.target = "_blank";
      a.rel = "noopener noreferrer";
    }
    return a;
  }

  function paint(ans) {
    var box = document.getElementById("ans");
    if (!box) return;
    var W = words();
    box.replaceChildren();
    if (!ans || !ans.terms || !ans.terms.length) { box.hidden = true; return; }
    box.hidden = false;

    var card = el("div", "ansbox" + (ans.ok ? "" : " ansnone"));

    var head = el("p", "anshead");
    head.appendChild(el("span", "anstag", ans.ok ? W.answer : W.none));
    if (ans.ok) head.appendChild(el("span", "ansfrom", W.from));
    card.appendChild(head);

    if (ans.ok) {
      var list = el("ol", "anssent");
      ans.sentences.forEach(function (s) {
        var li = el("li");
        li.lang = s.lang === "ar" ? "ar" : "en";
        li.dir = s.lang === "ar" ? "rtl" : "ltr";
        li.appendChild(document.createTextNode(s.t + " "));
        var src = ans.sources[s.src];
        if (src) {
          var mark = linkFor(src.url, String(s.src + 1), "ansref");
          mark.title = srcTitle(src, W === L.ar) + (src.sec ? " · " + src.sec : "");
          li.appendChild(mark);
        }
        list.appendChild(li);
      });
      card.appendChild(list);

      var srcs = el("div", "anssrc");
      srcs.appendChild(el("p", "anslbl", W.sources));
      var ol = el("ol");
      ans.sources.forEach(function (s) {
        var li = el("li");
        li.appendChild(linkFor(s.url, srcTitle(s, W === L.ar), "anssrclink"));
        li.appendChild(el("span", "ansmeta", srcMeta(s, W === L.ar)));
        ol.appendChild(li);
      });
      srcs.appendChild(ol);
      card.appendChild(srcs);
    } else {
      card.appendChild(el("p", "ansdecl", W.nonebody));
      if (ans.nearest && ans.nearest.length) {
        var nb = el("p", "ansmore");
        nb.appendChild(document.createTextNode(W.nearest + ": "));
        ans.nearest.forEach(function (n, i) {
          if (i) nb.appendChild(document.createTextNode(" · "));
          nb.appendChild(linkFor(n.url, n.t, "ansout"));
          if (n.sec) nb.appendChild(el("span", "ansmeta", " (" + n.sec + ")"));
        });
        card.appendChild(nb);
      }
    }

    if (ans.links && ans.links.length) {
      var more = el("p", "ansmore");
      more.appendChild(document.createTextNode(W.more + ": "));
      ans.links.forEach(function (l, i) {
        if (i) more.appendChild(document.createTextNode(" · "));
        var a = linkFor(l.url, l.t, "ansout");
        a.title = [l.pub, l.lic, l.use].filter(Boolean).join(" · ");
        more.appendChild(a);
        var meta = [l.pub, l.lic].filter(Boolean).join(" · ");
        if (meta) more.appendChild(el("span", "ansmeta", " (" + meta + ")"));
      });
      card.appendChild(more);
    }

    if (ans.ok) card.appendChild(el("p", "ansnote", W.note));
    box.appendChild(card);
  }

  /* one tap opens the page the sentence is printed on, in place; if the panel cannot open,
     the link does what a link does */
  document.addEventListener("click", function (e) {
    var a = e.target && e.target.closest ? e.target.closest("#ans a[data-page]") : null;
    if (!a) return;
    var raw = a.getAttribute("data-page") || "";
    var i = raw.indexOf(":");
    if (i < 0) return;
    var kind = raw.slice(0, i), id = raw.slice(i + 1);
    var opened = false;
    try { opened = !!(window.RadiEyeOpenPage && window.RadiEyeOpenPage(kind, id)); } catch (err) { opened = false; }
    if (opened) e.preventDefault();
  }, false);

  window.RadiEyeAnswer = { paint: paint, clear: clear };
})();
