/* Opens the tool named in #tool=…, using the app's own buttons and functions. */
(function (run) { if (document.readyState === 'complete') run(); else addEventListener('load', run); })(function () {
  var key = window.__tool;
  if (!key) return;
  var V = '#map-to-3d';
  var sec = function (n) { return function () { window.__openSection(n); }; };
  var T = {
    layers: [V, '[data-dock="layers"]'], poses: [V, '[data-dock="poses"]'], imaging: [V, '[data-dock="img"]'],
    dicom: [V, '#v-dicom-dock'], positions: ['#sh-chip-pos'], compare: ['#sh-chip-cmp'], lab: ['[data-nav="lab"]'],
    spotter: [V, '#v-spotter-btn'], learning: [V, '#v-learning-lab'], review: [V, '#sr-review'],
    search: ['[data-panel="p-search"]'], find: ['#find-open'], map: [], quiz: ['[data-nav="casesQNav"]'],
    cases: [sec('cases')], articles: [sec('articles')], topics: [sec('topics')], physio: [sec('physio')],
    ladders: [sec('ladders')], positioning: [sec('positioning')], progress: [sec('progress')]
  };
  if (!T[key]) return;
  var steps = ['#enter', '#welcome-skip?'].concat(T[key]), i = 0, tries = 0;
  (function next() {
    if (i >= steps.length) { history.replaceState(null, '', location.pathname + location.search); return; }
    var s = steps[i], opt = typeof s === 'string' && s.slice(-1) === '?';
    if (typeof s === 'function') { s(); i++; }
    else {
      var el = document.querySelector(opt ? s.slice(0, -1) : s);
      if (el) { el.click(); i++; tries = 0; } else if (opt || ++tries > 20) { i++; tries = 0; }
    }
    setTimeout(next, 500);
  })();
});
