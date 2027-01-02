  /* ---------- Cases ---------------------------------------------------------
     The case set, each with its own image, the finding, the normal to compare with,
     the pearl, and the organ it belongs to so the case can put that organ on the model. */
  var caseId = "";

  function cases() { return (DATA && DATA.CASES) || []; }

  function renderCases() {
    var body = $("dbody"), a = api();
    if (!body) return;
    var list = cases();
    if (!list.length) { body.innerHTML = '<p class="dnote">Loading the cases…</p>'; return; }
    if (caseId) {
      var c = list.filter(function (x) { return x.title === caseId; })[0];
      if (c) {
        var meshes = (ORGAN_MESH[c.organ] || []);
        var html = '<div class="drow"><b>' + esc(c.title) + "</b>" + reviewBadge(c) +
          '<span class="sub">' + esc(c.modality || "") + (c.difficulty ? " · " + esc(c.difficulty) : "") + "</span>" +
          (c.src ? '<div class="labstage"><img alt="' + esc(c.title) + '" src="' + esc(c.src) + '"></div>' : "") +
          /* v352: the finding is not shown before the reader answers. Same interaction the app has:
             the question first, then the finding, the comparison and the pearl. */
          (c.q && c.q.text ? '<span class="sub"><b>' + esc(c.q.text) + "</b></span>" +
            (Array.isArray(c.q.opts) ? '<span class="sub">' + c.q.opts.map(function (o, i) { return esc(String.fromCharCode(65 + i) + ". " + o); }).join(" · ") + "</span>" : "") : "") +
          '<button type="button" data-reveal="1">Reveal the finding</button>' +
          '<div class="casereveal" hidden><span class="sub"><b>Finding:</b> ' + esc(c.finding || "") + "</span>" +
          (c.normalCompare ? '<span class="sub"><b>Compare with normal:</b> ' + esc(c.normalCompare) + "</span>" : "") +
          (c.pearl ? '<span class="sub"><b>Pearl:</b> ' + esc(c.pearl) + "</span>" : "") + "</div>" +
          (meshes.length ? (a ? '<button type="button" data-caseorgan="' + esc(c.organ) + '">Show this organ on the model</button>'
             : '<button type="button" disabled aria-disabled="true">Show this organ on the model</button>' +
               '<span class="sub">The 3D body is not loaded yet, so this organ cannot be shown on it.</span>') : "") +
          '<button type="button" data-caseback="1">All cases</button>' +
          '<p class="labcred">' + esc(c.source || "") + (c.page ? ' · <a href="' + esc(c.page) + '" target="_blank" rel="noopener">source image</a>' : "") + "</p></div>" +
          '<p class="dnote">The case is a stored image with its own licence; the model is the anatomy it sits in. Teaching reference only, not for diagnosis.</p>';
        body.innerHTML = html;
        var om = body.querySelector("[data-caseorgan]");
        if (om) om.onclick = function () { var m = ORGAN_MESH[om.getAttribute("data-caseorgan")] || []; if (m.length && a && a.selectMany) a.selectMany(m); };
        var bk = body.querySelector("[data-caseback]");
        if (bk) bk.onclick = function () { caseId = ""; renderCases(); };
        var rv = body.querySelector("[data-reveal]");
        var box = body.querySelector(".casereveal");
        if (rv && box) rv.onclick = function () {
          box.hidden = false; rv.hidden = true;
          if (rv.dataset && rv.dataset.reveal) rv.dataset.reveal = "done";
        };
        return;
      }
      caseId = "";
    }
    body.innerHTML = '<p class="dsel">' + list.length + " cases. Tap one for the image, the finding and the normal to compare with.</p>" +
      '<div class="dlist">' + list.map(function (c) {
        return '<div class="drow"><b>' + esc(c.title) + "</b>" + reviewBadge(c) +
          '<span class="sub">' + esc(c.modality || "") + (c.organ ? " · " + esc(organName(c.organ)) : "") + "</span>" +
          '<button type="button" data-case="' + esc(c.title) + '">Open the case</button></div>';
      }).join("") + "</div>";
    body.querySelectorAll("[data-case]").forEach(function (b) {
      b.onclick = function () { caseId = b.getAttribute("data-case"); renderCases(); };
    });
  }

  function openCases() {
    /* v352: a case is an image, a finding and a teaching point; none of that needs the 3D body. The
       list draws from the data, and only "show this organ on the model" waits for the model. */
    var a = api();
    caseId = "";
    document.body.classList.add("tool");
    measureBar();
    if (!open.bound) { open.bound = true; addEventListener("resize", measureBar); }
    var t = $("dtitle");
    if (t) t.textContent = "Cases";
    var c = $("dclose");
    if (c) c.onclick = close;
    renderCases();
    loadEx().then(renderCases);
    requestAnimationFrame(function () { if (a && a.reframe) a.reframe(); });
  }

