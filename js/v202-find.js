/* RadiEye "Find the organ" (v202).
 *
 * A short tap exercise on the body map: the panel names an organ, the reader taps it on a
 * plain outline of the body, and the answer is marked in green. Organs the reader has missed
 * before come up first, so the exercise works on what is still shaky rather than on what is
 * already known. Misses are kept in localStorage under radieye_find_missed.
 *
 * The map itself is not touched: the panel draws its own copy of the #body outline, so the
 * reader's current colouring, selection and layer state stay as they are behind it.
 */
(function () {
  "use strict";

  var KEY = "radieye_find_missed";
  var ROUNDS = 8;

  function isAr() {
    var stage = document.getElementById("stage");
    if (stage && stage.getAttribute("dir") === "rtl") return true;
    try { return localStorage.getItem("radieye_lang") === "ar"; } catch (e) { return false; }
  }
  function readMissed() {
    try { var v = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(v) ? v : []; } catch (e) { return []; }
  }
  function writeMissed(list) {
    try { localStorage.setItem(KEY, JSON.stringify(list.slice(0, 40))); } catch (e) {}
  }
  function shuffled(list) {
    var a = list.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  /* Only organs that are actually drawn on the map can be asked for. */
  function playable() {
    var all = window.RADIEYE_ORGANS || [];
    var out = [];
    for (var i = 0; i < all.length; i++) {
      var o = all[i];
      if (o && o.id && document.querySelector('#organs [data-organ="' + o.id + '"]')) out.push(o);
    }
    return out;
  }
  function label(o, ar) {
    if (!ar) return o.en || o.id;
    var en = (o.en || "").replace(/\s*\([^)]*\)\s*$/, "");
    return (o.ar || o.en || o.id) + (en ? " (" + en + ")" : "");
  }

  var panel = null, restoreFocus = null;

  function close() {
    if (!panel) return;
    var p = panel;
    panel = null;
    p.remove();
    document.removeEventListener("keydown", onKey, true);
    if (restoreFocus && restoreFocus.focus) restoreFocus.focus();
    restoreFocus = null;
  }

  function onKey(e) {
    if (e.key === "Escape" && panel) { e.stopPropagation(); e.preventDefault(); close(); }
  }

  function open() {
    if (panel) return;
    var ar = isAr();
    var organs = playable();
    if (!organs.length) return;
    var byId = {};
    organs.forEach(function (o) { byId[o.id] = o; });

    /* missed organs first, then the rest in a random order, never the same organ twice */
    var missed = readMissed().filter(function (id) { return byId[id]; });
    var queue = [];
    shuffled(missed).forEach(function (id) { if (queue.indexOf(id) < 0) queue.push(id); });
    shuffled(organs.map(function (o) { return o.id; })).forEach(function (id) {
      if (queue.length < ROUNDS && queue.indexOf(id) < 0) queue.push(id);
    });

    var el = document.createElement("div");
    el.id = "find";
    el.dir = ar ? "rtl" : "ltr";
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-modal", "true");
    el.setAttribute("aria-labelledby", "find-q");
    el.innerHTML =
      '<header>' +
        '<button type="button" class="chip" id="find-x">' + (ar ? "إغلاق" : "Close") + "</button>" +
        '<b id="find-q"></b>' +
        '<span id="find-score" aria-live="off"></span>' +
      "</header>" +
      '<div class="map-stage" data-mod="xr" dir="ltr"></div>' +
      '<p id="find-msg" aria-live="polite">' +
        (ar ? "رسم توضيحي بشكل الأشعة، وليس صورة حقيقية" : "Illustration in X-ray style, not a real radiograph") +
      "</p>";

    var svg = document.getElementById("body").cloneNode(true);
    svg.removeAttribute("id");
    svg.removeAttribute("role");
    svg.removeAttribute("aria-label");
    svg.setAttribute("aria-hidden", "true");
    svg.querySelectorAll("[id]").forEach(function (n) { n.removeAttribute("id"); });
    svg.querySelectorAll(".organ").forEach(function (n) {
      n.setAttribute("class", "organ");
      n.removeAttribute("aria-label");
      n.removeAttribute("tabindex");
    });
    svg.querySelectorAll("[tabindex]").forEach(function (n) { n.removeAttribute("tabindex"); });
    el.querySelector(".map-stage").appendChild(svg);
    document.body.appendChild(el);
    panel = el;
    restoreFocus = document.getElementById("find-open");
    document.addEventListener("keydown", onKey, true);

    var q = el.querySelector("#find-q");
    var msg = el.querySelector("#find-msg");
    var scoreEl = el.querySelector("#find-score");
    var cur = null, asked = 0, right = 0, busy = false;

    function mark(id, on) {
      svg.querySelectorAll('[data-organ="' + id + '"]').forEach(function (n) {
        if (on) {
          n.classList.add("right");
          /* paint it last, so an organ that sits under the ribcage or the bowel still shows */
          if (n.parentNode) n.parentNode.appendChild(n);
        } else n.classList.remove("right");
      });
    }
    function next() {
      busy = false;
      svg.querySelectorAll(".right").forEach(function (n) { n.classList.remove("right"); });
      if (!queue.length || asked >= ROUNDS) {
        cur = null;
        q.textContent = ar ? "انتهى" : "Done";
        scoreEl.textContent = "";
        msg.textContent = (ar ? "النتيجة: " : "Score: ") + right + " / " + asked;
        return;
      }
      cur = queue.shift();
      asked++;
      if (ar) {
        q.textContent = "أين " + (byId[cur].ar || byId[cur].en || byId[cur].id) + "؟";
        var en = (byId[cur].en || "").replace(/\s*\([^)]*\)\s*$/, "");
        if (en) { var sub = document.createElement("span"); sub.className = "find-en"; sub.dir = "ltr"; sub.textContent = en; q.appendChild(sub); }
      } else {
        q.textContent = "Find the " + (byId[cur].en || byId[cur].id);
      }
      scoreEl.textContent = asked - 1 ? (asked - 1) + "/" + ROUNDS : "";
    }

    el.querySelector(".map-stage").addEventListener("click", function (ev) {
      if (!cur || busy) return;
      var hits = document.elementsFromPoint(ev.clientX, ev.clientY)
        .map(function (n) { return n.getAttribute && n.getAttribute("data-organ"); })
        .filter(Boolean);
      if (!hits.length) return;
      busy = true;
      var ok = hits.indexOf(cur) >= 0;
      var missed = readMissed().filter(function (id) { return id !== cur; });
      if (ok) {
        right++;
        msg.textContent = ar ? "صحيح" : "Correct";
      } else {
        missed.push(cur);
        msg.textContent = ar ? "الموضع الصحيح بالأخضر" : "The right one is shown in green";
      }
      writeMissed(missed);
      mark(cur, true);
      scoreEl.textContent = right + "/" + asked;
      setTimeout(next, ok ? 900 : 1600);
    });

    el.querySelector("#find-x").addEventListener("click", close);
    el.querySelector("#find-x").focus();
    next();
  }

  function mount() {
    var stage = document.getElementById("map-stage");
    if (!stage || document.getElementById("find-open")) return;
    var b = document.createElement("button");
    b.type = "button";
    b.id = "find-open";
    b.className = "chip";
    b.addEventListener("click", open);
    var setLabel = function () { b.textContent = isAr() ? "تعرّف على عضو" : "Find the organ"; };
    setLabel();
    var st = document.getElementById("stage");
    if (st && window.MutationObserver) {
      new MutationObserver(setLabel).observe(st, { attributes: true, attributeFilter: ["dir"] });
    }
    stage.appendChild(b);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount);
  else mount();

  window.RadiEyeFind = { open: open, close: close };
})();
