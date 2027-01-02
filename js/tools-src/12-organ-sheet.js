  /* ---------- Organ sheet ---------------------------------------------------
     The comp's working screen: one organ, three columns. Left: the organ, its
     modes (Read / Compare / Answer) and the modality chips. Middle: the stage,
     which is this one model. Right: TEST YOURSELF. On a phone three columns
     cannot exist, so the organ panel becomes the drawer, the stage keeps the
     top of the screen and the test sits under it, as the Phone artboards stack
     their cards. Nothing here loads a second model. */
  var SH_MODS = [["xr", "X-ray", "xray"], ["ct", "CT", "ct"], ["mr", "MRI", "mri"], ["us", "US", null]];
  var shOrgan = "", shPart = "", shMode = "read", shMod = "xr", shQ = null, shScore = { right: 0, asked: 0 }, shBound = false, shStoreBound = false;

  function shOrgans() { return (DATA && DATA.ORGANS) || []; }
  function shOrganData(id) {
    return shOrgans().filter(function (o) { return o.id === id; })[0] || null;
  }
  function shImgs(organ) {
    var out = {};
    images().forEach(function (x) {
      if (!x || x.organ !== organ || !x.src) return;
      var m = String(x.modality || "").toLowerCase();
      (out[m] = out[m] || []).push(x);
    });
    return out;
  }
  function shMeshes(organ) {
    var names = [];
    api() && api().parts().forEach(function (p) { if (organOf(p.name) === organ) names.push(p.name); });
    return names;
  }
  function shRoot() {
    var r = $("sheet3");
    if (r) return r;
    r = document.createElement("div");
    r.id = "sheet3";
    r.innerHTML = '<section class="shcol" id="shleft" aria-label="Organ"></section>' +
      '<section class="shstage" id="shstage" aria-hidden="true"></section>' +
      '<section class="shcol" id="shright" aria-label="Test yourself"></section>';
    document.body.appendChild(r);
    return r;
  }

  function shQuestion() {
    var list = shOrgans().filter(function (o) { return o.en; });
    if (list.length < 4) return null;
    /* the question asks about the organ on the stage, so that organ is always an option */
    var right = shOrganData(shOrgan) || list[0];
    var opts = [right], guard = 0;
    while (opts.length < 4 && guard++ < 200) {
      var c = list[Math.floor(Math.random() * list.length)];
      if (opts.indexOf(c) < 0) opts.push(c);
    }
    opts.sort(function () { return Math.random() - .5; });
    return { organ: right.id, name: right.en, opts: opts.map(function (o) { return o.en; }), ansText: right.en, pick: -1 };
  }

  function renderSheet() {
    var a = api(), left = $("shleft"), right = $("shright");
    if (!left || !right) return;
    var o = shOrgan ? (shOrganData(shOrgan) || shOrgans()[0] || null) : null;
    if (o && !shOrgan) shOrgan = o.id;
    var im = o ? shImgs(o.id) : {};
    var html = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><use href="./icons/ic-bone.svg#ic-bone"></use></svg>' +
      '<h2>Organ sheet</h2><p class="muted">One organ: read, compare, answer</p>' +
      '<div class="shpills">' + ["read", "compare", "answer"].map(function (m) {
        return '<button type="button" class="pill' + (shMode === m ? " on" : "") + '" data-sh-mode="' + m + '">' +
          m.charAt(0).toUpperCase() + m.slice(1) + "</button>";
      }).join("") + "</div>" +
      '<div class="shpills">' + SH_MODS.map(function (m) {
        return '<button type="button" class="pill' + (shMod === m[0] ? " on" : "") + '" data-sh-mod="' + m[0] + '">' + m[1] + "</button>";
      }).join("") + "</div>";
    /* the organ list: the sheet works on one organ at a time */
    if (!shOrgan && shPart) {
      html += '<div class="shread"><b>' + esc(shPart.replace(/_/g, " ")) + "</b>" +
        '<p class="shnote shnone">This part is not filed under an organ in the site\'s data, so it has no organ sheet. Tap an organ on the model, or choose one below.</p></div>';
    }
    html += '<div class="shorgs">' + shOrgans().map(function (x) {
      return '<button type="button" data-sh-organ="' + esc(x.id) + '"' + (x.id === shOrgan ? ' aria-pressed="true"' : "") + ">" + esc(x.en) + "</button>";
    }).join("") + "</div>";
    if (shMode === "read" && o) {
      var modName = (SH_MODS.filter(function (m) { return m[0] === shMod; })[0] || ["", "X-ray"])[1];
      /* v247: the picture comes first, under the organ's name, so it is on screen without a
         scroll; the reading text follows it. */
      html += '<div class="shread"><b>' + esc(o.en) + "</b>";
      /* v299: copy the term, or hear it. Both act on the organ the sheet is showing, and both use the
         pill row the sheet already styles, so nothing new is loaded to draw them. */
      html += '<div class="shpills"><button type="button" class="pill" id="sh-copy-term">Copy term</button>' +
        (("speechSynthesis" in window) ? '<button type="button" class="pill" id="sh-speak">Speak</button>' : "") + "</div>";
      /* the summary line comes before the picture, so the name, what the organ is, and the top of
         its picture are all on screen together on a phone */
      html += '<p class="muted">' + esc(o.sum_en || "") + "</p>";
      var pics0 = im[({ xr: "x-ray", ct: "ct", mr: "mri", us: "us" })[shMod] || "x-ray"] || [];
      if (pics0.length) {
        var p0 = pics0[0];
        html += '<figure class="shpic"><img src="' + esc(p0.src) + '" alt="' + esc(p0.caption || o.en) + '" decoding="async">' +
          "<figcaption>" +
          (p0.caption ? '<span class="shcap">' + esc(p0.caption) + "</span>" : "") +
          (p0.source ? '<span class="shcred">' + esc(p0.source) + "</span>" : "") +
          (p0.page ? '<a class="shsrc" href="' + esc(p0.page) + '" target="_blank" rel="noopener">Source: the file page on Wikimedia Commons' +
            (p0.licence ? " · " + esc(p0.licence) : "") + "</a>" : (p0.licence ? '<span class="shcred">' + esc(p0.licence) + "</span>" : "")) +
          "</figcaption></figure>";
      } else {
        html += '<p class="shnote shnone">No ' + esc(modName) + " picture is stored for this organ.</p>";
      }
      html += '<p class="muted">' + esc((shMod === "ct" ? o.ct_en : o.xr_en) || "") + "</p>" +
        '<p class="shnote">' + (shMod === "us"
          ? "This body has no ultrasound weighting. Stored ultrasound images still open here."
          : "The stage shows the organ on the one body, with the " + modName + " weighting applied to it.") + "</p></div>";
    }
    if (shMode === "compare" && o) {
      html += '<div class="shcmp">' + SH_MODS.map(function (m) {
        var k = m[1].toLowerCase(), n = (im[k] || []).length;
        return '<div class="shrow"><b>' + m[1] + "</b><span class=\"muted\">" + (n ? n + " stored image" + (n > 1 ? "s" : "") : "no stored image") + "</span>" +
          '<button type="button" data-sh-mod="' + m[0] + '">Show on the model</button></div>';
      }).join("") + "</div>";
    }
    if (shMode === "answer") {
      if (!shQ) shQ = shQuestion();
      if (shQ) {
        html += '<div class="shread"><b>Question ' + (shScore.asked + 1) + "</b>" +
          '<p class="muted">Which organ is selected on the model?</p></div>';
      }
    }
    left.innerHTML = html;

    var r = '<p class="eyebrow">Test yourself</p>';
    if (shMode === "answer" && shQ) {
      r += '<p class="muted">' + esc(shQ.name ? "Spot it on the body, then answer." : "") + "</p>";
      r += shQ.opts.map(function (t, i) {
        var cls = "opt";
        if (shQ.pick >= 0) {
          if (shQ.opts[i] === shQ.ansText) cls += " ok";
          else if (i === shQ.pick) cls += " no";
        }
        return '<button type="button" class="' + cls + '" data-sh-opt="' + i + '"><b>' + "ABCD"[i] + "</b>&nbsp;" + esc(t) + "</button>";
      }).join("");
      r += '<div class="shfoot"><span class="muted">' + (shQ.pick < 0 ? "Pick one" : (shQ.opts[shQ.pick] === shQ.ansText ? "Right" : "Not quite")) +
        " · " + shScore.right + " of " + shScore.asked + '</span><button type="button" class="btn2" id="shnext">Next</button></div>';
    } else if (shMode === "compare") {
      r += '<p class="muted">The same organ across the four modalities the comps list. Choose one on the left to put it on the body.</p>';
    } else {
      r += '<p class="muted">Switch to Answer to test yourself on the organ on the stage.</p>';
    }
    /* a phone cannot hold three columns: the test goes under the organ panel,
       in the same single scrolling sheet the Phone artboards use */
    if (innerWidth <= 820) {
      right.innerHTML = "";
      left.insertAdjacentHTML("beforeend", '<div class="shtest">' + r + "</div>");
    } else {
      right.innerHTML = r;
    }

    left.querySelectorAll("[data-sh-organ]").forEach(function (b) {
      b.onclick = function () {
        shOrgan = b.getAttribute("data-sh-organ");
        var names = shMeshes(shOrgan);
        if (a && names.length && a.selectMany) a.selectMany(names);
        if (shMode === "answer") shQ = shQuestion();
        renderSheet();
      };
    });
    /* v299: the two term pills. Copy writes the organ's name to the clipboard with a plain-textarea
       fallback for browsers that refuse the async API; Speak reads it in the page's language and says
       so on the pill while it talks. Neither sends anything anywhere. */
    try {
    var ct = $("sh-copy-term");
    if (ct) ct.onclick = function () {
      var txt = (o && o.en) || "";
      var done = function (ok) {
        ct.textContent = ok ? "Copied" : "Copy failed";
        setTimeout(function () { ct.textContent = "Copy term"; }, 1600);
      };
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(txt).then(function () { done(true); }, function () { done(false); });
        } else {
          var ta = document.createElement("textarea");
          ta.value = txt; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0";
          document.body.appendChild(ta); ta.select();
          var ok = false;
          try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
          document.body.removeChild(ta);
          done(ok);
        }
      } catch (e) { done(false); }
    };
    var spk = $("sh-speak");
    if (spk) spk.onclick = function () {
      try {
        var u = new SpeechSynthesisUtterance((o && o.en) || "");
        u.lang = (document.documentElement.getAttribute("lang") === "ar") ? "ar-EG" : "en-US";
        speechSynthesis.cancel();
        speechSynthesis.speak(u);
        spk.textContent = "Speaking";
        setTimeout(function () { spk.textContent = "Speak"; }, 1400);
      } catch (e) { spk.textContent = "No voice"; }
    };
    } catch (e) {}
    left.querySelectorAll("[data-sh-mode]").forEach(function (b) {
      b.onclick = function () {
        shMode = b.getAttribute("data-sh-mode");
        if (shMode === "answer") {
          var nm = shMeshes(shOrgan);
          if (a && nm.length && a.selectMany) a.selectMany(nm);
          shQ = shQuestion();
        }
        renderSheet();
      };
    });
    left.querySelectorAll("[data-sh-mod]").forEach(function (b) {
      b.onclick = function () {
        shMod = b.getAttribute("data-sh-mod");
        var map = (SH_MODS.filter(function (m) { return m[0] === shMod; })[0] || [])[2];
        if (map && a && a.setModality) a.setModality(map);
        renderSheet();
      };
    });
    $("sheet3").querySelectorAll("[data-sh-opt]").forEach(function (b) {
      b.onclick = function () {
        if (!shQ || shQ.pick >= 0) return;
        shQ.pick = +b.getAttribute("data-sh-opt");
        shScore.asked++;
        if (shQ.opts[shQ.pick] === shQ.ansText) shScore.right++;
        renderSheet();
      };
    });
    var nx = $("shnext");
    if (nx) nx.onclick = function () { shQ = shQuestion(); renderSheet(); };
  }

  function openSheet() {
    var a = api();
    if (!a) return;
    document.body.classList.remove("h", "w", "x", "tool");
    document.body.classList.add("sheet3");
    document.documentElement.setAttribute("data-sheet", "1");
    var lb0 = $("lab3"); if (lb0) lb0.hidden = true;
    document.documentElement.removeAttribute("data-lab");
    var r = shRoot();
    r.hidden = false;
    var d = $("drawer");
    if (d) d.style.display = "none";
    var hm = $("home");
    if (hm) hm.style.display = "none";
    if (!shBound) {
      shBound = true;
      a.onSelect(function () {
        if (!document.body.classList.contains("sheet3")) return;
        var sel = a.selected();
        var o = sel ? organOf(sel.name) : null;
        if (o && o !== shOrgan) { shOrgan = o; renderSheet(); }
      });
    }
    /* v243: the sheet opens on the organ the scene says is in hand, and follows it while open,
       so it can never show Brain while the model has the heart selected. */
    var S0 = window.RadiEyeShared;
    if (S0) {
      var now = S0.get();
      if (now && now.organ) { shOrgan = now.organ; shPart = ""; }
      else if (now && now.structure) { shOrgan = ""; shPart = now.structure; }
      if (!shStoreBound) {
        shStoreBound = true;
        S0.on(function (ev) {
          if (ev.changed.indexOf("organ") < 0 && ev.changed.indexOf("structure") < 0) return;
          var o = ev.state.organ;
          /* v249: a part the data files under no organ is named as such, instead of leaving the
             sheet on whatever organ was open before */
          shPart = (!o && ev.state.structure) ? ev.state.structure : "";
          if (o) shOrgan = o;
          else if (shPart) shOrgan = "";
          if (document.body.classList.contains("sheet3")) renderSheet();
        });
      }
    }
    renderSheet();
    loadEx().then(function () { renderSheet(); });
    requestAnimationFrame(function () { if (a && a.reframe) a.reframe(); });
  }

