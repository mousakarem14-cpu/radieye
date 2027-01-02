  /* ---------- Radiation: dose per study, and kVp / mAs ----------------------
     Every figure here comes from content/radiation.json, which names the page it was
     read from and the date it was opened. Where the two UKHSA pages disagree the range
     is shown, not an average. The sliders are a simulation and say so. */
  var radKvp = 80, radMas = 10, radData = null;
  function radLoad() {
    if (radData) return Promise.resolve(radData);
    return fetch("./content/radiation.json", { cache: "force-cache" })
      .then(function (r) { return r.json(); })
      .then(function (d) { radData = d; return d; })
      .catch(function () { return null; });
  }
  /* A linear 0-10 mSv bar turned the dental film and the chest X-ray into dots, which reads as
     "nothing" on a screen whose point is that they are small but real. The bar is logarithmic from
     0.004 mSv (below the smallest study) to 10 mSv, so every study is visible and the ratio between
     a dental film and a CT is still obvious at a glance. The printed numbers stay as sourced. */
  var RAD_FLOOR = 0.004;
  function radBar(v, max) {
    if (v == null) return 0;
    var f = Math.log(v / RAD_FLOOR) / Math.log(max / RAD_FLOOR);
    return Math.max(3, Math.round(100 * Math.min(1, Math.max(0, f))));
  }
  function renderRadiation() {
    var body = $("dbody");
    if (!body) return;
    radLoad().then(function (d) {
      if (!d) { body.innerHTML = '<p class="dsel">The dose table could not be loaded.</p>'; return; }
      var max = 10; /* CT abdomen and pelvis, the largest study in the table */
      var bg = d.background.ukAnnual;
      var rows = d.studies.map(function (st) {
        var v = st.value != null ? st.value : (st.high != null ? st.high : st.low);
        var label = st.value != null ? st.value + " mSv"
          : (st.low != null && st.high != null ? st.low + "\u2013" + st.high + " mSv"
            : (st.high != null ? "less than " + st.high + " mSv" : "no figure"));
        var days = v != null ? Math.round(v / bg * 365) : null;
        var srcs = (st.sources || []).map(function (id) {
          var x = d.sources.filter(function (y) { return y.id === id; })[0];
          return x ? x.name.replace(/^.*?\u2014\s*/, "") : "";
        }).filter(Boolean).join("; ");
        return '<div class="radrow"><div class="radhead"><b>' + esc(st.name) + '</b><span class="radval">' + label + "</span></div>" +
          '<div class="radbar"><i style="width:' + radBar(v, max) + '%"></i></div>' +
          '<div class="radsub">' + (days != null ? days + " days of UK background" : "not shown") +
          (st.note ? " \u00b7 " + esc(st.note) : "") +
          (srcs ? " \u00b7 source: " + esc(srcs) : "") + "</div></div>";
      }).join("");
      var sim = d.simulation;
      body.innerHTML =
        '<p class="dsel">Effective dose per examination on one scale. The bar is the dose, the number is what the source states.</p>' +
        '<div class="radlist">' + rows + "</div>" +
        '<p class="dnote">Background: UK average ' + bg + " mSv per year. " + esc(d.background.note) + "</p>" +
        '<div class="radsim"><b>kVp and mAs</b>' +
        '<p class="dnote">' + esc(sim.label) + "</p>" +
        '<label class="radctl">kVp <output id="radkvpv">' + radKvp + '</output><input id="radkvp" type="range" min="' + sim.kvp.min + '" max="' + sim.kvp.max + '" value="' + radKvp + '"></label>' +
        '<label class="radctl">mAs <output id="radmasv">' + radMas + '</output><input id="radmas" type="range" min="' + sim.mas.min + '" max="' + sim.mas.max + '" value="' + radMas + '"></label>' +
        '<img id="radimg" src="./assets/ladders/pe_xray.jpg" alt="Sample chest radiograph, showing the simulated effect">' +
        '<p class="dnote" id="radout"></p></div>' +
        '<p class="dnote">Sources: ' + d.sources.map(function (s) {
          return '<a href="' + s.url + '" target="_blank" rel="noopener">' + esc(s.name) + "</a> (" + esc(s.updated) + ", opened " + s.opened + ")";
        }).join(" \u00b7 ") + "</p>";
      function upd() {
        var k = +$("radkvp").value, m = +$("radmas").value;
        radKvp = k; radMas = m;
        $("radkvpv").textContent = k; $("radmasv").textContent = m;
        var rel = Math.pow(k / 80, 2.5) * (m / 10);
        var bright = (0.45 + 0.55 * Math.min(1, m / 40)).toFixed(2);
        var con = (1.55 - 0.85 * ((k - 50) / 70)).toFixed(2);
        $("radimg").style.filter = "brightness(" + bright + ") contrast(" + con + ")";
        $("radout").textContent = "Relative dose " + rel.toFixed(2) + "\u00d7 the 80 kVp / 10 mAs reference. " +
          "Density rises with mAs; subject contrast falls as kVp rises. A relative indicator only, not a patient dose.";
      }
      ["radkvp", "radmas"].forEach(function (id) { var el = $(id); if (el) el.oninput = upd; });
      upd();
    });
  }
  function openRadiation() {
    var a = api();
    if (!a) return;
    document.body.classList.add("tool");
    measureBar();
    var t = $("dtitle"); if (t) t.textContent = "Radiation";
    var c = $("dclose"); if (c) c.onclick = close;
    renderRadiation();
    requestAnimationFrame(function () { if (a && a.reframe) a.reframe(); });
  }

  window.RadiEyeTools = {
    positioning: { open: open, close: close, forPart: projsFor, render: render, apply: function (k) { apply(k); } },
    /* v243: the one place a mesh name and the organ it belongs to are joined, read by the
       scene state so the model, the sheet and imaging name the same organ */
    organOf: organOf,
    /* v306: a cited answer names one article, one case or one topic, not the top of a list.
       Each panel already keeps the id it is showing, so this sets it and redraws. */
    openAt: function (kind, id) {
      if (kind === "article" || kind === "topic") return topicsArticlesModule.openAt(kind, id);
      if (kind === "case") { openCases(); caseId = id || ""; renderCases(); return true; }
      return false;
    },
    regionOf: function (n) { var o = organOf(n); return (o && REG[o]) || ""; },
    meshesOfOrgan: function (o) { return (ORGAN_MESH[o] || []).slice(); },
    layers: { open: openLayers, close: closeAnatomyLayers, render: renderLayers },
    imaging: { open: openImaging, close: closeImaging, render: renderImaging },
    lab: { open: openImagingLab, close: imagingLabModule.close, render: renderImagingLab,
      forPart: imagingLabModule.forPart, warm: imagingLabModule.warm },
    ladders: { open: openLadders, close: modalityLaddersModule.close, render: renderLadders },
    cases: { open: openCases, close: close, render: renderCases },
    quiz: { open: openQuiz, close: closeQuiz, render: renderQuiz },
    dicom: { open: openDicom, close: close, render: renderDicom },
    dissect: { open: openDissect, close: closeAnatomyLayers, render: renderDissect },
    spotter: { open: openSpotter, close: closeSpotter, render: renderSpotter },
    topics: { open: openTopics, close: close, render: renderTopics },
    articles: { open: openArticles, close: close, render: renderArticles },
    physio: { open: openMovement, close: close, render: renderMovement },
    progress: { open: openProgress, close: close, render: renderProgress },
    muscle: { open: openAtlas, close: close, render: renderAtlas },
    teeth: { open: openTeeth, close: close, render: renderTeeth },
    measure: { open: openMeasure, close: close, render: renderMeasure },
    review: { open: openReview, close: reviewModule.close, render: renderReview },
    radiation: { open: openRadiation, close: close, render: renderRadiation },
    lab3: { open: openLab, close: closeLab, render: renderLab },
    sheet: { open: openSheet, close: function () { document.documentElement.removeAttribute('data-sheet'); document.body.classList.remove('sheet3'); var r = $('sheet3'); if (r) r.hidden = true; var d = $('drawer'); if (d) d.style.display = ''; var hm = $('home'); if (hm) hm.style.display = ''; close(); }, render: renderSheet }
  };
  /* the projection list and the images are only needed once the student is working:
     fetching data.json on the start screen put 165 KB in the first paint for nothing */
  document.addEventListener("radeye-first-frame", function () {
    if (window.RadiEyeTools && window.RadiEyeTools.lab) window.RadiEyeTools.lab.warm();
  }, { once: true });
})();
