/* RadiEye Learning Quiz module.
   Owns quiz data, session state and panel events. Uses the existing drawer and data.json;
   it does not duplicate the model or alter the learning content. */
(function (window, document) {
  "use strict";
  var state = { i: 0, pick: -1, right: 0, done: 0 };
  var pool = null, set = null, dataPromise = null, data = null;
  var QUIZ_N = 10;
  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function shuffleIdx(n) {
    var idx = [];
    for (var i = 0; i < n; i++) idx.push(i);
    for (var j = n - 1; j > 0; j--) { var k = Math.floor(Math.random() * (j + 1)); var t = idx[j]; idx[j] = idx[k]; idx[k] = t; }
    return idx;
  }
  function loadData() {
    if (data) return Promise.resolve(data);
    if (dataPromise) return dataPromise;
    dataPromise = fetch("./data.public.json", { cache: "force-cache" })
      .then(function (r) { if (!r.ok) throw new Error("Question data unavailable"); return r.json(); })
      .then(function (d) { data = d || {}; return data; })
      .catch(function () { data = {}; return data; });
    return dataPromise;
  }
  function buildPool() {
    if (pool) return pool;
    if (!data || !((data.ORGANS || []).length)) return [];
    var out = [];
    (data.ERR_CASES || []).forEach(function (q) {
      if (q && Array.isArray(q.opts) && typeof q.ans === "number" && q.ans >= 0 && q.ans < q.opts.length)
        out.push({ proj: q.proj, scenario: q.scenario, opts: q.opts.slice(), ans: q.ans, why: q.why });
    });
    (data.ORGANS || []).forEach(function (o) {
      [o.q, o.q2].forEach(function (q) {
        if (q && q.text && Array.isArray(q.opts) && typeof q.ans === "number" && q.ans >= 0 && q.ans < q.opts.length)
          out.push({ proj: o.en || o.id, scenario: q.text, opts: q.opts.slice(), ans: q.ans, why: q.exp || "" });
      });
    });
    pool = out;
    return pool;
  }
  function items() {
    if (set) return set;
    var all = buildPool();
    if (!all.length) return [];
    set = shuffleIdx(all.length).slice(0, Math.min(QUIZ_N, all.length)).map(function (i) {
      var q = all[i];
      return { proj: q.proj, scenario: q.scenario, opts: q.opts.slice(), ansText: String(q.opts[q.ans]), why: q.why, order: null };
    });
    return set;
  }
  function order(q) {
    if (!q.order) q.order = shuffleIdx(q.opts.length);
    return q.order.map(function (i) { return q.opts[i]; });
  }
  function answerAt(q) { return order(q).indexOf(q.ansText); }
  function render() {
    var body = $("dbody");
    if (!body) return;
    var qs = items();
    if (!qs.length) { body.innerHTML = '<p class="dnote">Questions could not be loaded. Check the connection and reopen the quiz.</p>'; return; }
    if (state.i >= qs.length) {
      body.innerHTML = '<p class="dsel">Done: <b>' + state.right + " / " + qs.length + '</b> right.</p>' +
        '<button type="button" id="dquizagain">Start again</button>' +
        '<p class="dnote">Ten questions drawn from the film faults and the organ bank. Start again for a fresh ten.</p>';
      var again = $("dquizagain");
      if (again) again.onclick = function () { state = { i: 0, pick: -1, right: 0, done: 0 }; set = null; render(); };
      return;
    }
    var q = qs[state.i], shown = order(q), right = answerAt(q);
    var html = '<p class="dsel">Question ' + (state.i + 1) + " of " + qs.length +
      (state.done ? " · " + state.right + " right so far" : "") + '</p>' +
      '<div class="drow"><b>' + esc(q.proj || "") + '</b><span class="sub">' + esc(q.scenario || "") + '</span></div>';
    if (state.pick >= 0) {
      html += '<div class="drow"><b>' + (state.pick === right ? "Right." : "Not quite. The answer is " + String.fromCharCode(65 + right) + ".") + '</b>' +
        '<span class="sub">' + esc(q.why || "") + '</span>' +
        '<button type="button" id="dquiznext">' + (state.i + 1 >= qs.length ? "See the score" : "Next question") + '</button></div>';
    }
    html += '<div class="dlist">' + shown.map(function (option, i) {
      var button = "";
      if (state.pick < 0) button = '<button type="button" data-opt="' + i + '" aria-label="Choose ' + String.fromCharCode(65 + i) + ': ' + esc(option) + '">Choose ' + String.fromCharCode(65 + i) + '</button>';
      else if (i === right) button = '<button type="button" aria-pressed="true">Correct answer</button>';
      else if (i === state.pick) button = '<button type="button" aria-pressed="false">Your answer</button>';
      return '<div class="drow"><span class="sub">' + String.fromCharCode(65 + i) + ". " + esc(option) + '</span>' + button + '</div>';
    }).join("") + '</div>';
    body.innerHTML = html;
    body.querySelectorAll("[data-opt]").forEach(function (button) {
      button.onclick = function () {
        if (state.pick >= 0) return;
        state.pick = Number(button.getAttribute("data-opt"));
        state.done = 1;
        if (shown[state.pick] === q.ansText) state.right++;
        render();
      };
    });
    var next = $("dquiznext");
    if (next) next.onclick = function () { state.i++; state.pick = -1; render(); };
  }
  function open() {
    state = { i: 0, pick: -1, right: 0, done: 0 };
    document.body.classList.add("tool");
    var title = $("dtitle"); if (title) title.textContent = "Quiz";
    var close = $("dclose"); if (close) close.onclick = closePanel;
    render();
    loadData().then(function () { pool = null; render(); });
    if (window.RadiEye3D && window.RadiEye3D.reframe) requestAnimationFrame(function () { window.RadiEye3D.reframe(); });
  }
  function closePanel() {
    document.body.classList.remove("tool");
    var readout = $("read"); if (readout) readout.textContent = "";
    if (window.RadiEye3D && window.RadiEye3D.reframe) window.RadiEye3D.reframe();
  }
  window.RadiEyeLearningQuiz = Object.freeze({ open: open, close: closePanel, render: render, snapshot: function () { return { i: state.i, pick: state.pick, right: state.right, done: state.done }; } });
})(window, document);
