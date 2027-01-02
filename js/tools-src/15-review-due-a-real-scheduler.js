  // Shuffled indexes 0..n-1. Defined here because this section is bundled into js/tools.js, where
  // learning-quiz.js's own shuffleIdx is not in scope (the reference threw "shuffleIdx is not defined").
  function shuffleIdx(n) {
    var a = [], i, k, j, t;
    for (i = 0; i < n; i++) a.push(i);
    for (k = n - 1; k > 0; k--) { j = Math.floor(Math.random() * (k + 1)); t = a[k]; a[k] = a[j]; a[j] = t; }
    return a;
  }
  /* Review scheduler now runs in its isolated module; preserve the legacy registry API. */
  var reviewModule = window.RadiEyeReviewModule.create({
    $: $, esc: esc, shuffleIdx: shuffleIdx, api: api, measureBar: measureBar,
    close: close, loadEx: loadEx, getData: function () { return DATA; }
  });
  var openReview = reviewModule.open, renderReview = reviewModule.render;
