  /* ---------- Body Lab ------------------------------------------------------
     Lab-day / Lab-night: the six modes down the left, the stage in the middle,
     the lessons by bone on the right. Each mode is something that already works,
     shown in the comp's layout; the stage is the one model, never a second one.
     On a phone the six modes become a row and the lessons a sheet, as the Phone
     artboards stack their cards. */
  var LAB_MODES = window.RadiEyeToolConfig.LAB_MODES;
  var LAB_BONES = window.RadiEyeToolConfig.LAB_BONES;
  var labMode = "move", labBound = false;

  function labRoot() {
    var r = $("lab3");
    if (r) return r;
    r = document.createElement("div");
    r.id = "lab3";
    r.innerHTML = '<button id="labback" type="button">← Back to the model</button>' +
      '<p id="labnote" role="status" hidden></p>' +
      '<nav id="labnav" aria-label="Lab tools"></nav>' +
      '<section id="labmain" aria-label="Mode"></section>' +
      '<aside id="labaside" aria-label="Lessons by bone"></aside>';
    document.body.appendChild(r);
    return r;
  }

  /* v269: this used to return silently in every case that can go wrong - no bridge, no names, no
     mesh match - so a row could do nothing at all with no word to the student. Each outcome now
     says what happened, misses are named on screen, and they are logged so the data can be fixed. */
  function labSay(text) {
    var n = $("labnote");
    if (!n) return;
    n.textContent = text || "";
    n.hidden = !text;
  }
  function labSelect(names, label) {
    var a = api();
    var what = label ? '"' + label + '"' : "This row";
    if (!names || !names.length) { labSay(what + " names no structure, so there is nothing to put on the model."); return false; }
    if (!a) { labSay("The 3D body is not loaded on this screen yet, so " + what + " cannot be shown on it. Open the 3D view to load the body, then come back."); return false; }
    var have = [];
    try { have = (a.parts() || []).map(function (p) { return p.name; }); } catch (e) { have = []; }
    if (!have.length) { labSay("The 3D body is still loading, so " + what + " cannot be shown yet. Try again in a moment."); return false; }
    var hit = names.filter(function (n) { return have.indexOf(n) >= 0; });
    var miss = names.filter(function (n) { return have.indexOf(n) < 0; });
    if (miss.length) {
      try { console.warn("RadiEye lab: no mesh matches " + miss.join(", ") + (label ? " (row: " + label + ")" : "")); } catch (e) {}
      /* v273: a miss is a record, not a dead end. It goes to the device's own record with the screen
         and the row that asked for it, and from there it can be exported or opened as an issue. */
      try {
        if (window.RadiEyeMiss) miss.forEach(function (n) {
          window.RadiEyeMiss.record({ name: n, screen: "lab · condition", state: label || "" });
        });
      } catch (e) {}
    }
    if (!hit.length) {
      labSay("Nothing on the model matches " + names.join(", ") + ", so there is nothing to show. The name is not in the model's part list.");
      try {
        if (window.RadiEyeMiss) names.forEach(function (n) {
          window.RadiEyeMiss.record({ name: n, screen: "lab · condition", state: label || "" });
        });
      } catch (e) {}
      return false;
    }
    if (a.selectMany) a.selectMany(hit);
    if (miss.length) labSay("On the model: " + hit.join(", ") + ". Not found in the model: " + miss.join(", ") + ".");
    else labSay("");
    return true;
  }

  /* v329: every "open the pose tool" button goes through the same route the menu uses, so the landing page
     never tells a reader that the body cannot be posed while the app beside it poses it. */
  document.addEventListener("click", function (e) {
    var b = e.target && e.target.closest ? e.target.closest("[data-pose-door]") : null;
    if (!b) return;
    e.preventDefault();
    /* v373: the pose tools run on the main model now. The stick opens here; the old poses frame is
       only a fallback for a build where the ported panel is not there. */
    try { if (typeof window.RadiEyePoseOpen === "function" && window.RadiEyePoseOpen()) return; } catch (err) {}
    try { if (typeof window.open_ === "function") { window.open_("poses"); return; } } catch (err) {}
    location.href = "./app.html#tool=poses";
  });
  function renderLab() {
    var nav = $("labnav"), main = $("labmain"), aside = $("labaside"), a = api();
    if (!nav || !main || !aside) return;
    nav.innerHTML = LAB_MODES.map(function (m) {
      return '<button type="button" class="tool" data-lab-mode="' + m[0] + '"' + (labMode === m[0] ? ' aria-pressed="true"' : "") + ">" +
        '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><use href="./icons/' + m[2] + '.svg#' + m[2] + '"></use></svg>' +
        "<span>" + m[1] + "</span></button>";
    }).join("");

    var sel = a && a.selected ? a.selected() : null;
    var h = "";
    if (labMode === "move") {
      h = '<p class="eyebrow">Move</p><p class="muted">Drag the body to turn it, pinch or scroll to zoom. The view buttons work on the same model.</p>' +
        '<div class="labrow">' + [["0", "Front"], ["1", "Side"], ["2", "Back"]].map(function (v) {
          return '<button type="button" data-lab-view="' + v[0] + '">' + v[1] + "</button>";
        }).join("") + '<button type="button" data-lab-btn="sweep">X-ray</button>' +
        '<button type="button" data-lab-btn="angle">Angle</button>' +
        '<button type="button" data-lab-btn="perf">Lite</button>' +
        '<button type="button" data-lab-btn="reset">Reset view</button></div>';
    } else if (labMode === "pose") {
      /* v329: this panel used to say the body could not be posed at all. The app poses it, so the panel is a door
         to it now. The reference ranges stay where they are, next door. */
      h = '<p class="eyebrow">Pose</p><p class="muted">The body in the 3D workspace can be posed: open the pose tool, turn a joint with the joystick, ' +
        'and read the sourced limit for the movement you are making. The reference ranges on this page are the same numbers, without the movement.</p>' +
        '<button type="button" data-pose-door="1">Open the pose tool</button>';
    } else if (labMode === "condition") {
      var cs = cases();
      h = '<p class="eyebrow">Condition</p><p class="muted">' + cs.length + " worked cases. Open one to put its organ on the body.</p>" +
        '<div class="lablist">' + cs.map(function (c, i) {
          return '<div class="labitem"><b>' + esc(c.title) + '</b><span class="muted">' + esc(c.modality) + "</span>" +
            '<button type="button" data-lab-case="' + i + '">On the model</button></div>';
        }).join("") + "</div>";
    } else if (labMode === "movement") {
      var js = joints();
      h = '<p class="eyebrow">Movement</p><p class="muted">Reference ranges, with the joint put on the model. To move the joint itself, open the pose tool.</p>' +
        '<button type="button" data-pose-door="1">Open the pose tool</button>' +
        '<div class="lablist">' + js.map(function (j) {
          return '<div class="labitem"><b>' + esc(j.d.name) + '</b><span class="muted">' +
            (j.d.ranges || []).map(function (r) { return esc(r[0]) + " " + r[1][0] + "-" + r[1][1] + "°"; }).join(" · ") +
            '</span><button type="button" data-lab-joint="' + esc(j.id) + '">On the model</button></div>';
        }).join("") + "</div>";
    } else if (labMode === "physiology") {
      var ts = topics();
      h = '<p class="eyebrow">Physiology</p><p class="muted">' + ts.length + " topics. Each one can put its region on the body.</p>" +
        '<div class="lablist">' + ts.map(function (t) {
          return '<div class="labitem"><b>' + esc(t.d.name) + '</b><span class="muted">' + esc(t.d.summary || "") + "</span>" +
            '<button type="button" data-lab-topic="' + esc(t.id) + '">Region</button></div>';
        }).join("") + "</div>";
    } else {
      h = '<p class="eyebrow">Lessons</p><p class="muted">The lessons live in the tools that already carry them: articles, the quiz, and the Learning Lab.</p>' +
        '<div class="labrow"><button type="button" data-lab-open="articles">Articles</button>' +
        '<button type="button" data-lab-open="quiz">Quiz</button>' +
        '<button type="button" data-lab-open="sheet">Organ sheet</button></div>';
    }
    var missN = 0;
    try { missN = (window.RadiEyeMiss && window.RadiEyeMiss.count) ? window.RadiEyeMiss.count() : 0; } catch (e) {}
    /* v371: the body switch belongs here, beside the model it changes. It was a menu item that
       reloaded the page and dropped the reader on the landing; now it reloads and comes back here. */
    var here = (window.RADIEYE_SEX === "female") ? "female" : "male";
    h += '<p class="labsex"><button type="button" data-lab-sex="1" data-en="' +
      (here === "female" ? "Male body" : "Female body") + '">' +
      (here === "female" ? "Male body" : "Female body") + '</button>' +
      '<span class="muted">Switches the model and keeps you in the lab.</span></p>';
    h += '<p class="labmiss"><button type="button" id="lab-miss-open">Missing from the model' +
      (missN ? " (" + missN + ")" : "") + "</button></p>";
    main.innerHTML = h;
    var lsw = main.querySelector("[data-lab-sex]");
    if (lsw) lsw.onclick = function () {
      var to = here === "female" ? "male" : "female";
      if (typeof window.RADIEYE_SWITCH_SEX === "function") {
        window.RADIEYE_SWITCH_SEX(to, true);
        return;
      }
      /* Safe fallback for an older host page: keep the lab route and explicitly opt into the rig. */
      location.search = "?sex=" + to + (to === "female" ? "&rig=1" : "") + "&lab=1";
    };
    var lmo = $("lab-miss-open");
    if (lmo) lmo.onclick = function () { try { window.RadiEyeMiss.open(); } catch (e) {} };

    aside.innerHTML = '<p class="eyebrow">Lessons by bone</p><ol class="brows">' +
      LAB_BONES.map(function (b) { return '<li><button type="button" data-lab-bone="' + esc(b[0]) + '"><span>' + esc(b[0]) + "</span><span aria-hidden=\"true\">→</span></button></li>"; }).join("") +
      "</ol>" +
      '<div class="labcard"><b>' + (sel ? esc(sel.label) : "Nothing selected") + "</b>" +
      '<p class="muted">' + (sel ? "On the model now." : "Choose a bone to open its lessons.") + "</p></div>";

    /* a phone cannot hold three areas: the lessons join the mode column */
    if (innerWidth <= 820) {
      main.insertAdjacentHTML("beforeend", '<div class="lablessons">' + aside.innerHTML + "</div>");
      aside.innerHTML = "";
    }
    nav.querySelectorAll("[data-lab-mode]").forEach(function (b) {
      b.onclick = function () { labMode = b.getAttribute("data-lab-mode"); renderLab(); };
    });
    main.querySelectorAll("[data-lab-view]").forEach(function (b) {
      b.onclick = function () { var v = document.querySelector('#tools [data-v="' + b.getAttribute("data-lab-view") + '"]'); if (v) v.click(); };
    });
    main.querySelectorAll("[data-lab-btn]").forEach(function (b) {
      b.onclick = function () { var id = b.getAttribute("data-lab-btn"), e = $(id); if (e) e.click(); };
    });
    main.querySelectorAll("[data-lab-case]").forEach(function (b) {
      b.onclick = function () {
        var c = cases()[+b.getAttribute("data-lab-case")];
        if (!c) return;
        var ok = labSelect((String(c.organ || "") + "").split(/[,;]/).map(function (x) { return x.trim().toLowerCase().replace(/\s+/g, "_"); }).filter(Boolean), c.title);
        /* v269: "On the model" has to put the model in front of the student; when the selection
           fails the lab stays and says why, so the row is never a dead button.
           v358: a row that puts something on the model ends the lab first (closeLab, not close):
           close() only shuts the tool panel, so the lab's own Move/Pose bar stayed over the organ. */
        if (ok) closeLab();
      };
    });
    main.querySelectorAll("[data-lab-joint]").forEach(function (b) {
      b.onclick = function () { var jid = b.getAttribute("data-lab-joint");
        var ok = labSelect(JOINT_MESH[jid] || [], jid);
        if (ok) closeLab(); };
    });
    main.querySelectorAll("[data-lab-topic]").forEach(function (b) {
      b.onclick = function () { var tid = b.getAttribute("data-lab-topic");
        var _treg = (window.RadiEyeToolConfig && window.RadiEyeToolConfig.TOPIC_REGION) || {};
        var ok = labSelect(_treg[tid] || [], tid);
        if (ok) closeLab(); };
    });
    main.querySelectorAll("[data-lab-open]").forEach(function (b) {
      b.onclick = function () {
        var k = b.getAttribute("data-lab-open");
        closeLab();
        if (window.RadiEyeTools && window.RadiEyeTools[k] && window.RadiEyeTools[k].open) window.RadiEyeTools[k].open();
      };
    });
    $("lab3").querySelectorAll("[data-lab-bone]").forEach(function (b) {
      b.onclick = function () {
        var name = b.getAttribute("data-lab-bone");
        var pair = LAB_BONES.filter(function (x) { return x[0] === name; })[0];
        var ok = labSelect(pair ? pair[1] : [], name);
        if (ok) closeLab();
      };
    });
  }

  function closeLab() {
    document.body.classList.remove("lab3");
    document.documentElement.removeAttribute("data-lab");
    var r = $("lab3");
    if (r) r.hidden = true;
    var hm = $("home");
    if (hm) hm.style.display = "";
    labSay("");
    close();
  }

  function openLab() {
    /* v269: this used to return without a word when window.RadiEye3D was absent, so the screen
       silently refused to open. It opens now and says what is missing; the rows report the same
       thing when they are used. */
    var a = api();
    document.body.classList.remove("h", "w", "x", "tool");
    document.body.classList.add("lab3");
    document.documentElement.setAttribute("data-lab", "1");
    var sh0 = $("sheet3"); if (sh0) sh0.hidden = true;
    document.documentElement.removeAttribute("data-sheet");
    var r = labRoot();
    r.hidden = false;
    var d = $("drawer");
    if (d) d.style.display = "none";
    var hm = $("home");
    if (hm) hm.style.display = "none";
    if (!labBound && a && a.onSelect) {
      labBound = true;
      a.onSelect(function () { if (document.body.classList.contains("lab3")) renderLab(); });
    }
    var lb = $("labback");
    /* v357: this called close(), which only shuts the tool panel and reframes the body - the lab
       screen stayed open, so the one on-screen way out did nothing on a phone. It leaves the lab. */
    if (lb && !lb.__wired) { lb.__wired = true; lb.onclick = function () { closeLab(); }; }
    renderLab();
    loadEx().then(renderLab);
    if (!a) {
      labSay("The 3D body is not loaded on this screen yet. The lists work, but a row cannot put anything on the model until the body is loaded - open the 3D view once and come back.");
      /* v269: the body can arrive while the lab is open. The note must not be left standing once it
         does, or a student is told something is missing that is right there. */
      var tries = 0;
      var watch = setInterval(function () {
        tries++;
        var up = api();
        if (up) {
          clearInterval(watch);
          labSay("");
          if (!labBound && up.onSelect) { labBound = true; up.onSelect(function () { if (document.body.classList.contains("lab3")) renderLab(); }); }
          renderLab();
        } else if (tries > 40 || !document.body.classList.contains("lab3")) clearInterval(watch);
      }, 1500);
    }
    requestAnimationFrame(function () { if (a && a.reframe) a.reframe(); });
  }

