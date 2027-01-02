  /* ---------- Movement and Progress -----------------------------------------
     Movement is the reference range per joint, with the joint put on the model, so a
     student reads the numbers against the body. It does not animate: his tree has no
     pose rig, and a panel that claimed to move the body would be lying.
     Progress is this session only, honestly labelled: quiz and spotter scores as they
     happen, nothing stored, nothing invented. */
  var JOINT_MESH = window.RadiEyeToolConfig.JOINT_MESH;
  var jointId = "";

  function joints() {
    var j = (DATA && DATA.PHYS_JOINTS) || {};
    return Object.keys(j).map(function (k) { return { id: k, d: j[k] }; });
  }

  function renderMovement() {
    var body = $("dbody"), a = api();
    if (!body) return;
    var list = joints();
    if (!list.length) { body.innerHTML = '<p class="dnote">Loading the joint ranges…</p>'; return; }
    if (jointId) {
      var j = list.filter(function (x) { return x.id === jointId; })[0];
      if (j) {
        var html = '<div class="drow"><b>' + esc(j.d.name) + "</b>" +
          '<div class="kv">' + (j.d.ranges || []).map(function (r) {
            return "<i>" + esc(r[0]) + "</i><span>" + r[1][0] + " to " + r[1][1] + " degrees" +
              (r[2] ? ' · <span class="jsrc">' + esc(r[2]) + "</span>" : "") + "</span>";
          }).join("") + "</div>" +
          (j.d.info ? '<span class="sub">' + esc(j.d.info) + "</span>" : "") +
          (a ? '<button type="button" data-joint="1">Put this joint on the model</button>'
             : '<button type="button" data-joint="1" disabled aria-disabled="true">Put this joint on the model</button>' +
               '<span class="sub">The 3D body is not loaded yet, so this joint cannot be shown on it. The ranges above are the sourced ones and do not depend on the model.</span>') +
          '<button type="button" data-jointback="1">All joints</button></div>' +
          '<p class="dnote">Reference ranges, shown against the joint itself. To move the joint on the body, open the pose tool in the 3D workspace: it turns the joint with a joystick and shows the sourced limit for that movement.</p>' +
          '<button type="button" data-pose-door="1">Open the pose tool</button>';
        body.innerHTML = html;
        var jb = body.querySelector("[data-joint]");
        if (jb) jb.onclick = function () { var m = JOINT_MESH[j.id] || []; if (m.length && a && a.selectMany) a.selectMany(m); };
        var bk = body.querySelector("[data-jointback]");
        if (bk) bk.onclick = function () { jointId = ""; renderMovement(); };
        return;
      }
      jointId = "";
    }
    body.innerHTML = '<p class="dsel">' + list.length + " joints, each with its reference range and its place on the body.</p>" +
      '<div class="dlist">' + list.map(function (j) {
        return '<div class="drow"><b>' + esc(j.d.name) + "</b>" +
          '<span class="sub">' + ((j.d.ranges || []).map(function (r) { return esc(r[0]) + " " + r[1][0] + "-" + r[1][1] + "°"; }).join(" · ") || "no sourced range yet") + "</span>" +
          '<button type="button" data-jointrow="' + esc(j.id) + '">Open</button></div>';
      }).join("") + "</div>";
    body.querySelectorAll("[data-jointrow]").forEach(function (b) {
      b.onclick = function () { jointId = b.getAttribute("data-jointrow"); renderMovement(); };
    });
  }

  function openMovement() {
    /* v351: a reference list of joints and sourced ranges needs no 3D. Refusing to open it until a
       million-triangle model has arrived is the wrong trade for a reader on a weak connection, so the
       list draws from the data alone and only the "show this joint on the model" control waits. */
    var a = api();
    jointId = "";
    document.body.classList.add("tool");
    measureBar();
    if (!open.bound) { open.bound = true; addEventListener("resize", measureBar); }
    var t = $("dtitle");
    if (t) t.textContent = "Movement";
    var c = $("dclose");
    if (c) c.onclick = close;
    renderMovement();
    loadEx().then(renderMovement);
    requestAnimationFrame(function () { if (a && a.reframe) a.reframe(); });
  }

  /* v297: progress export and import. Everything this app keeps on the device is a radieye* key, so the
     whole of it travels as one dated JSON file and comes back the same way. The import is capped at
     512 KB and only radieye* keys are accepted, so a file cannot write arbitrary storage keys. Counts
     are reported both ways: how many keys went out, and how many came back or were skipped. */
  var PROG_RE = /^radieye/i, progMsg = "";
  function progKeys() {
    var out = [];
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (k && PROG_RE.test(k)) out.push(k);
      }
    } catch (e) {}
    return out.sort();
  }
  function progExport() {
    var keys = progKeys(), obj = {};
    keys.forEach(function (k) { try { var v = localStorage.getItem(k); if (typeof v === "string") obj[k] = v; } catch (e) {} });
    var payload = { app: "RadiEye", kind: "progress", exported: new Date().toISOString(), keys: obj };
    var text = JSON.stringify(payload, null, 1);
    var d = new Date();
    var stamp = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
    try {
      var blob = new Blob([text], { type: "application/json" });
      var a2 = document.createElement("a");
      a2.href = URL.createObjectURL(blob);
      a2.download = "radieye-progress-" + stamp + ".json";
      a2.click();
      setTimeout(function () { URL.revokeObjectURL(a2.href); }, 1000);
      progMsg = keys.length + " keys exported as radieye-progress-" + stamp + ".json (" + Math.max(1, Math.round(text.length / 1024)) + " KB).";
    } catch (e) { progMsg = "This browser would not let the file be saved."; }
    renderProgress();
  }
  function progImport(file) {
    if (!file) return;
    if (file.size > 512 * 1024) {
      progMsg = "That file is " + Math.round(file.size / 1024) + " KB; the limit is 512 KB.";
      renderProgress(); return;
    }
    var fr = new FileReader();
    fr.onload = function () {
      var got = 0, skipped = 0, bad = 0;
      try {
        var data = JSON.parse(String(fr.result));
        var src = (data && data.keys) || data;
        if (!src || typeof src !== "object") throw new Error("shape");
        Object.keys(src).forEach(function (k) {
          if (!PROG_RE.test(k) || typeof src[k] !== "string") { skipped++; return; }
          try { localStorage.setItem(k, src[k]); got++; } catch (e) { bad++; }
        });
      } catch (e) { progMsg = "That file is not a RadiEye progress export."; renderProgress(); return; }
      progMsg = got + " keys imported" + (skipped ? ", " + skipped + " skipped" : "") + (bad ? ", " + bad + " could not be written" : "") + ". Reload the page to see them.";
      renderProgress();
    };
    fr.onerror = function () { progMsg = "That file could not be read."; renderProgress(); };
    fr.readAsText(file);
  }

  function renderProgress() {
    var body = $("dbody"), a = api();
    if (!body) return;
    var rev = (DATA && DATA.REVIEW) || {};
    var spot = (spotterModule && spotterModule.snapshot) ? spotterModule.snapshot() : { asked: 0, right: 0 };
    var html = '<p class="dsel">This session, on this device.</p>';
    html += '<div class="dlist">' +
      '<div class="drow"><b>Spotter</b><span class="sub">' + (spot.asked ? spot.right + " right of " + spot.asked + " asked" : "nothing asked yet") + "</span></div>" +
      '<div class="drow"><b>Quiz</b><span class="sub">' + ((window.RadiEyeLearningQuiz && window.RadiEyeLearningQuiz.snapshot().done) ? window.RadiEyeLearningQuiz.snapshot().right + " right of " + window.RadiEyeLearningQuiz.snapshot().i + " answered" : "nothing answered yet") + "</span></div>" +
      '<div class="drow"><b>Model</b><span class="sub">' + (a && a.parts ? a.parts().length + " structures loaded" : "loading") + (a && a.selected ? ", " + (a.selected() ? "1 selected" : "nothing selected") : "") + "</span></div>" +
      "</div>";
    html += '<p class="dnote">Scores live in this tab only: nothing is stored and nothing is sent anywhere. The clinical review status of the content is: ' + esc(rev.status || "not stated") + ".</p>";
    /* the result of the last export or import sits above the buttons, so it is in view the moment the
       button is pressed instead of below the fold of the sheet */
    if (progMsg) html += '<p class="dnote" id="prog-note">' + esc(progMsg) + "</p>";
    html += '<div class="prog-io"><button type="button" id="prog-export">Export progress</button>' +
      '<button type="button" id="prog-import">Import progress</button>' +
      '<input type="file" id="prog-file" accept="application/json,.json" hidden></div>';
    html += '<p class="dnote">One dated JSON file of every radieye* key on this device; import takes such a file up to 512 KB.</p>';
    body.innerHTML = html;
    if (!$("prog-css")) {
      var st = document.createElement("style");
      st.id = "prog-css";
      st.textContent = ".prog-io{display:flex;gap:8px;margin:10px 0}" +
        ".prog-io button{flex:1 1 0;min-height:42px;border-radius:10px;border:1px solid rgba(127,201,220,.35);background:rgba(127,201,220,.12);color:#cfe6ee;font:inherit;font-size:12.5px;cursor:pointer}" +
        ".prog-io button:active{background:rgba(127,201,220,.22)}";
      document.head.appendChild(st);
    }
    var be = $("prog-export"), bi = $("prog-import"), bf = $("prog-file");
    if (be) be.onclick = progExport;
    if (bi && bf) bi.onclick = function () { bf.click(); };
    if (bf) bf.onchange = function () { progImport(bf.files && bf.files[0]); bf.value = ""; };
  }

  function openProgress() {
    var a = api();
    if (!a) return;
    document.body.classList.add("tool");
    measureBar();
    if (!open.bound) { open.bound = true; addEventListener("resize", measureBar); }
    var t = $("dtitle");
    if (t) t.textContent = "Progress";
    var c = $("dclose");
    if (c) c.onclick = close;
    renderProgress();
    loadEx().then(renderProgress);
    requestAnimationFrame(function () { if (a && a.reframe) a.reframe(); });
  }
