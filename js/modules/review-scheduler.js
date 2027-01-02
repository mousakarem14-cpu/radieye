/* Review scheduler isolated from the shared tools runtime. IndexedDB remains local to this device. */
(function (root) {
  "use strict";
  function create(deps) {
    var $ = deps.$, esc = deps.esc, shuffleIdx = deps.shuffleIdx;
  /* ---------- Review due: a real scheduler -----------------------------------
     Cards live in IndexedDB on this device, nothing is uploaded. A card is one
     question from data.json; answering it sets the next due date (short after a
     miss, longer after each correct answer). The screen shows what is due now and
     says plainly when nothing has been answered yet. */
  var RV_DB = "radieye-review", RV_STORE = "cards", rvDb = null, rvBusy = false;
  function rvOpen() {
    return new Promise(function (res, rej) {
      if (rvDb) return res(rvDb);
      var r = indexedDB.open(RV_DB, 1);
      r.onupgradeneeded = function () {
        var db = r.result;
        if (!db.objectStoreNames.contains(RV_STORE)) db.createObjectStore(RV_STORE, { keyPath: "id" });
      };
      r.onsuccess = function () { rvDb = r.result; res(rvDb); };
      r.onerror = function () { rej(r.error); };
    });
  }
  function rvAll() {
    return rvOpen().then(function (db) {
      return new Promise(function (res) {
        var q = db.transaction(RV_STORE).objectStore(RV_STORE).getAll();
        q.onsuccess = function () { res(q.result || []); };
        q.onerror = function () { res([]); };
      });
    }).catch(function () { return []; });
  }
  function rvPut(card) {
    return rvOpen().then(function (db) {
      return new Promise(function (res) {
        var w = db.transaction(RV_STORE, "readwrite").objectStore(RV_STORE).put(card);
        w.onsuccess = function () { res(); };
        w.onerror = function () { res(); };
      });
    }).catch(function () {});
  }
  /* every question the data holds becomes a card the first time the screen is opened */
  function rvDeck() {
    var data = deps.getData() || {}, out = [], org = data.ORGANS || [];
    org.forEach(function (o) {
      if (o.q && o.q.text) out.push({ id: o.id + ":q1", organ: o.id, organName: o.en, q: o.q.text, opts: o.q.opts, ans: o.q.ans, ansText: String(o.q.opts[o.q.ans]) });
      if (o.q2 && o.q2.text) out.push({ id: o.id + ":q2", organ: o.id, organName: o.en, q: o.q2.text, opts: o.q2.opts, ans: o.q2.ans, ansText: String(o.q2.opts[o.q2.ans]) });
    });
    return out;
  }
  function rvSeed() {
    return rvAll().then(function (have) {
      var seen = {};
      have.forEach(function (c) { seen[c.id] = 1; });
      var deck = rvDeck().filter(function (c) { return !seen[c.id]; });
      return Promise.all(deck.map(function (c) {
        return rvPut({ id: c.id, organ: c.organ, organName: c.organName, q: c.q, opts: c.opts,
          ans: c.ans, ansText: c.ansText, due: 0, interval: 0, ease: 2.5, reps: 0, lapses: 0 });
      })).then(function () { return rvAll(); });
    });
  }
  var rvPick = null, rvShown = [];
  function rvDue(cards) { var now = Date.now(); return cards.filter(function (c) { return (c.due || 0) <= now; }); }
  function renderReview() {
    var body = $("dbody");
    if (!body) return;
    if (rvBusy) return;
    rvBusy = true;
    rvSeed().then(function (cards) {
      rvBusy = false;
      var due = rvDue(cards).sort(function (a, b) { return (a.due || 0) - (b.due || 0); });
      var answered = cards.filter(function (c) { return (c.reps || 0) > 0; }).length;
      var nextAt = cards.filter(function (c) { return (c.due || 0) > Date.now(); })
        .sort(function (a, b) { return a.due - b.due; })[0];
      var data = deps.getData() || {};
      var rv = data.REVIEW || {}, org = data.ORGANS || [];
      var undated = org.filter(function (o) { return !o.reviewed_on; }).length;
      var head = '<p class="dsel">' + (answered
        ? answered + " of " + cards.length + " questions answered at least once, " + due.length + " due now."
        : "Nothing has been answered yet. " + cards.length + " questions are waiting to start.") + "</p>";
      var h = head;
      if (due.length) {
        var c = due[0];
        h += '<div class="dlist"><div class="drow"><b>' + esc(c.q) + "</b><span class=\"sub\">" + esc(c.organName || "") + "</span></div></div>";
        /* v244: the same fix as the quiz: the card's answer is its text, and the order is drawn
           here, so the right option is not always the first one the bank happens to store */
        rvShown = shuffleIdx((c.opts || []).length).map(function (k) { return (c.opts || [])[k]; });
        h += '<div class="rvopts">' + rvShown.map(function (o, k) {
          return '<button type="button" data-rv-opt="' + k + '">' + esc(o) + "</button>";
        }).join("") + "</div>";
        h += '<p class="dnote" id="rvnote">' + (c.reps ? "Seen " + c.reps + " time" + (c.reps === 1 ? "" : "s") + "." : "First time.") + "</p>";
        if (rvPick !== null && rvPick !== undefined) {
          h += '<p class="dnote" id="rvsay">' + (rvPick.right ? "Right." : "Not this one: the answer is " + esc(c.ansText || (c.opts || [])[c.ans] || "") + ".") + "</p>";
        }
      } else {
        h += '<div class="dlist"><div class="drow"><b>Nothing is due right now</b><span class="sub">' +
          (nextAt ? "next at " + new Date(nextAt.due).toLocaleString() : "answer a question to start the schedule") + "</span></div></div>";
      }
      h += '<div class="dlist">' +
        '<div class="drow"><b>Questions in the deck</b><span class="sub">' + cards.length + "</span></div>" +
        '<div class="drow"><b>Answered at least once</b><span class="sub">' + answered + "</span></div>" +
        '<div class="drow"><b>Due now</b><span class="sub">' + due.length + "</span></div>" +
        '<div class="drow"><b>Content review status</b><span class="sub">' + esc(rv.status || "not stated") + "</span></div>" +
        '<div class="drow"><b>Organs with a review date</b><span class="sub">' + (org.length - undated) + " of " + org.length + "</span></div>" +
        "</div>" +
        '<p class="dnote">The schedule is stored on this device only, in IndexedDB. Nothing is sent anywhere.</p>';
      body.innerHTML = h;
      body.querySelectorAll("[data-rv-opt]").forEach(function (b) {
        b.onclick = function () {
          var k = +b.getAttribute("data-rv-opt"), card = due[0];
          var right = !!(rvShown[k] !== undefined && rvShown[k] === (card.ansText || (card.opts || [])[card.ans]));
          rvAnswer(due[0], right).then(function () { rvPick = null; renderReview(); });
        };
      });
      if (due.length && rvPick === null) rvPick = undefined;
    }).catch(function (e) {
      rvBusy = false;
      body.innerHTML = '<p class="dsel">The review schedule could not be opened on this device.</p>' +
        '<p class="dnote">' + esc(String(e && e.message || e)) + "</p>";
    });
  }
  function rvAnswer(card, right) {
    var now = Date.now();
    var c = { id: card.id, organ: card.organ, organName: card.organName, q: card.q, opts: card.opts, ans: card.ans,
      ease: card.ease || 2.5, interval: card.interval || 0, reps: card.reps || 0, lapses: card.lapses || 0 };
    if (right) {
      c.reps = (c.reps || 0) + 1;
      c.interval = c.reps === 1 ? 1 : (c.reps === 2 ? 3 : Math.round((c.interval || 1) * c.ease));
      c.ease = Math.min(3, (c.ease || 2.5) + 0.05);
    } else {
      c.lapses = (c.lapses || 0) + 1;
      c.reps = 0;
      c.interval = 0;
      c.ease = Math.max(1.3, (c.ease || 2.5) - 0.2);
    }
    c.due = now + (right ? c.interval * 86400000 : 600000);
    c.lastOk = right;
    rvPick = { right: right };
    return rvPut(c);
  }
  function openReview() {
    var a = deps.api();
    if (!a) return;
    document.body.classList.add("tool");
    deps.measureBar();
    var t = $("dtitle"); if (t) t.textContent = "Review due";
    var c = $("dclose"); if (c) c.onclick = deps.close;
    renderReview();
    deps.loadEx().then(renderReview);
    requestAnimationFrame(function () { if (a && a.reframe) a.reframe(); });
  }


    return Object.freeze({ open: openReview, close: deps.close, render: renderReview });
  }
  root.RadiEyeReviewModule = Object.freeze({ create: create });
})(window);
