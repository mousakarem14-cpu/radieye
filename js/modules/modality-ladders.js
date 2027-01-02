/* Modality ladders: independent reader controller over the existing app shell. */
(function (root) {
  "use strict";
  function create(deps) {
    var LAD = null, ladLoad = null, ladId = "";
    function load() {
      if (LAD) return Promise.resolve(LAD);
      if (ladLoad) return ladLoad;
      ladLoad = fetch("./content/ladders.json", { cache: "force-cache" })
        .then(function (r) { if (!r.ok) throw new Error("Ladder content unavailable"); return r.json(); })
        .then(function (d) { LAD = Array.isArray(d && d.ladders) ? d.ladders : []; return LAD; })
        .catch(function () { LAD = []; return LAD; });
      return ladLoad;
    }
    function detail(L) {
      var html = '<div class="drow"><b>' + deps.esc(L.pathology) + "</b>" +
        '<span class="sub">' + L.steps.length + " step" + (L.steps.length > 1 ? "s" : "") +
        (L.same_patient ? " · one patient through every modality" : "") + "</span>" +
        '<button type="button" data-ladback="1">All ladders</button></div>';
      L.steps.forEach(function (st, i) {
        var img = st.file ? './' + deps.esc(st.file) : (st.remote_src ? deps.esc(st.remote_src) : "");
        html += '<div class="drow"><b>' + (i + 1) + ". " + deps.esc(st.modality_display || st.modality) + "</b>";
        if (img) html += '<div class="labstage"><img alt="' + deps.esc(st.modality_display || st.modality) + '" src="' + img + '" loading="lazy"></div>';
        else html += '<span class="sub">Image not supplied for this step.</span>';
        html += '<span class="sub"><b>Shows:</b> ' + deps.esc(st.shows) + "</span>" +
          '<span class="sub"><b>Cannot show:</b> ' + deps.esc(st.cannot_show) + "</span>" +
          (st.wrongly_expected ? '<span class="sub"><b>Commonly expected wrongly:</b> ' + deps.esc(st.wrongly_expected) + "</span>" : "") +
          (st.note ? '<span class="sub">' + deps.esc(st.note) + "</span>" : "") +
          '<p class="labcred">' + deps.esc(st.author || "") + (st.author ? " · " : "") +
          (st.licence_url ? '<a href="' + deps.esc(st.licence_url) + '" target="_blank" rel="noopener">' + deps.esc(st.licence || "licence") + "</a>" : deps.esc(st.licence || "")) +
          (st.source_url ? ' · <a href="' + deps.esc(st.source_url) + '" target="_blank" rel="noopener">source</a>' : "") + "</p></div>";
      });
      if (L.credit_line) html += '<p class="labcred">' + deps.esc(L.credit_line) + "</p>";
      var links = [L.article ? '<a href="' + deps.esc(L.article) + '" target="_blank" rel="noopener">Article</a>' : "",
        L.doi ? '<a href="' + deps.esc(L.doi) + '" target="_blank" rel="noopener">DOI</a>' : ""].filter(Boolean).join(" · ");
      if (links) html += '<p class="labcred">' + links + "</p>";
      return html;
    }
    function render() {
      var body = deps.$("dbody");
      if (!body) return;
      if (!LAD) { body.innerHTML = '<p class="dnote">Loading the ladders…</p>'; return; }
      if (ladId) {
        var selected = LAD.filter(function (x) { return x.id === ladId; })[0];
        if (selected) {
          body.innerHTML = detail(selected);
          var back = body.querySelector("[data-ladback]");
          if (back) back.onclick = function () { ladId = ""; render(); };
          return;
        }
        ladId = "";
      }
      body.innerHTML = '<p class="dsel">One case through X-ray, CT and MRI, in the order a student meets them. ' +
        LAD.length + " ladders, each with its own authors and licences.</p>" +
        '<div class="dlist">' + LAD.map(function (L) {
          return '<div class="drow"><b>' + deps.esc(L.pathology) + "</b>" +
            '<span class="sub">' + (L.steps || []).map(function (st) { return deps.esc(st.modality_display || st.modality); }).join(" → ") + "</span>" +
            '<button type="button" data-lad="' + deps.esc(L.id) + '">Open the ladder</button></div>';
        }).join("") + "</div>" +
        '<p class="dnote">Every step says what it shows and what it cannot show, because the teaching point is usually the limit of the modality before it. Teaching reference only.</p>';
      body.querySelectorAll("[data-lad]").forEach(function (b) {
        b.onclick = function () { ladId = b.getAttribute("data-lad"); render(); };
      });
    }
    function open() {
      var a = deps.api();
      if (!a) return;
      ladId = "";
      document.body.classList.add("tool");
      deps.measureBar();
      if (!open.bound) { open.bound = true; addEventListener("resize", deps.measureBar); }
      var t = deps.$("dtitle"); if (t) t.textContent = "Modality ladders";
      var c = deps.$("dclose"); if (c) c.onclick = deps.close;
      render(); load().then(render);
      requestAnimationFrame(function () { if (a.reframe) a.reframe(); });
    }
    return Object.freeze({ open: open, close: deps.close, render: render });
  }
  root.RadiEyeModalityLaddersModule = Object.freeze({ create: create });
})(window);
