  /* ---------- Muscle atlas, Teeth, Measurements, Review due -----------------
     Four rows that used to hand the student to the old app.html screen. Each of
     these shows only what this build actually holds, and says so where it holds
     nothing. */
  function MUS_REGION(n) {
    if (/deltoid|shoulder|rotator/.test(n)) return "Shoulder";
    if (/chest_muscles|pector/.test(n)) return "Chest";
    if (/intercostal|diaphragm/.test(n)) return "Chest wall";
    if (/trapezius/.test(n)) return "Upper back";
    if (/back_muscles|latissimus|erector/.test(n)) return "Back";
    if (/abdominal|oblique|rectus_ab/.test(n)) return "Abdomen";
    if (/neck_muscles|sternocleido/.test(n)) return "Neck";
    if (/pelvic_floor/.test(n)) return "Pelvis";
    if (/iliopsoas|gluteal/.test(n)) return "Hip";
    if (/adductors|quadriceps|hamstrings|sartorius/.test(n)) return "Thigh";
    if (/calf|shin_muscles|tibialis/.test(n)) return "Leg";
    if (/foot_muscles/.test(n)) return "Foot";
    if (/hand_muscles/.test(n)) return "Hand";
    if (/forearm_muscles/.test(n)) return "Forearm";
    if (/upper_arm_muscles|biceps|triceps|brachialis/.test(n)) return "Arm";
    return "not stated";
  }
  function renderAtlas() {
    var body = $("dbody"), a = api();
    if (!body || !a) return;
    var ms = a.parts().filter(function (p) { return p.sys === "muscles"; });
    ms.sort(function (x, y) {
      var r = MUS_REGION(x.name), t = MUS_REGION(y.name);
      return r === t ? x.label.localeCompare(y.label) : r.localeCompare(t);
    });
    body.innerHTML = '<p class="dsel">' + ms.length + " muscles on the one model, each with the region it sits in.</p>" +
      '<div class="dlist">' + ms.map(function (p) {
        return '<div class="drow"><b>' + esc(p.label) + '</b><span class="sub">' + MUS_REGION(p.name) + "</span>" +
          '<button type="button" data-mus="' + esc(p.name) + '">Show</button></div>';
      }).join("") + "</div>" +
      '<p class="dnote">Regions are the standard anatomical ones for each muscle. Show selects that muscle on the model.</p>';
    body.querySelectorAll("[data-mus]").forEach(function (b) {
      b.onclick = function () {
        var n = b.getAttribute("data-mus");
        if (window.RadiEye3D && window.RadiEye3D.selectMany) window.RadiEye3D.selectMany([n]);
      };
    });
  }
  function openAtlas() {
    var a = api();
    if (!a) return;
    document.body.classList.add("tool");
    measureBar();
    var t = $("dtitle"); if (t) t.textContent = "Muscle atlas";
    var c = $("dclose"); if (c) c.onclick = close;
    renderAtlas();
    requestAnimationFrame(function () { if (a && a.reframe) a.reframe(); });
  }

  var FDI_UP = window.RadiEyeToolConfig.FDI_UP;
  var FDI_LO = window.RadiEyeToolConfig.FDI_LO;
  var FDI_QUAD = window.RadiEyeToolConfig.FDI_QUAD;
  var FDI_POS = window.RadiEyeToolConfig.FDI_POS;
  var toothSel = null;
  function toothRow(r) {
    return '<p class="arch">' + r.map(function (n) {
      return '<button type="button" data-tooth="' + n + '" aria-pressed="' + (toothSel === n) + '">' + n + "</button>";
    }).join("") + "</p>";
  }
  /* v284: the model ships the teeth as one fused mesh. teeth.glb holds each tooth on its own, and
     index.html loads it the first time this tool asks, so the picker can put one tooth on the model
     instead of the whole set. Until it arrives the tool says what it has. */
  function toothParts() {
    var a = api();
    if (!a || !a.parts) return [];
    return a.parts().filter(function (p) { return /^tooth_\d\d$/.test(p.name); });
  }
  function pickTooth(n) {
    var a = api();
    if (!a || !a.selectMany) return false;
    /* third molars are in the FDI grid but not in this mesh set: say so instead of doing nothing */
    return !!a.selectMany(["tooth_" + n]);
  }
  function renderTeeth() {
    var body = $("dbody");
    if (!body) return;
    var a = api(), tp = toothParts(), has = tp.length > 0;
    var selPart = toothSel ? tp.filter(function (p) { return p.name === "tooth_" + toothSel; })[0] : null;
    var one = toothSel
      ? ("FDI " + toothSel + ": " + FDI_QUAD[Math.floor(toothSel / 10)] + ", " + FDI_POS[toothSel % 10] + "." +
         (selPart ? " On the model now: " + selPart.label + "." : (has ? " This tooth is not in this model's mesh set." : "")))
      : "No tooth selected.";
    body.innerHTML = '<p class="dsel">Two arches in FDI numbering. Pick a tooth.</p>' +
      '<div class="fdi">' + toothRow(FDI_UP) + toothRow(FDI_LO) + "</div>" +
      '<p class="dnote">' + one + "</p>" +
      (has
        ? '<p class="dnote">28 teeth, each one its own mesh on the model, numbered in FDI. The name is per tooth. Root count, eruption dates and per-tooth imaging are not in this build.</p>'
        : '<p class="dnote">Loading the teeth as separate meshes. If they do not arrive, this build holds them as one structure and cannot put a single tooth on the model.</p>') +
      (has ? '<button type="button" id="thshow">Show the whole set on the model</button>' : "");
    body.querySelectorAll("[data-tooth]").forEach(function (b) {
      b.onclick = function () {
        toothSel = +b.getAttribute("data-tooth");
        if (a && a.dental && !toothParts().length) {
          a.dental().then(function () { pickTooth(toothSel); renderTeeth(); });
          return;
        }
        pickTooth(toothSel); renderTeeth();
      };
    });
    var sh = $("thshow");
    if (sh) sh.onclick = function () { if (window.RadiEye3D && window.RadiEye3D.selectMany) window.RadiEye3D.selectMany(["teeth"]); };
  }
  function openTeeth() {
    var a = api();
    if (!a) return;
    document.body.classList.add("tool");
    measureBar();
    var t = $("dtitle"); if (t) t.textContent = "Teeth";
    var c = $("dclose"); if (c) c.onclick = close;
    renderTeeth();
    /* the dental layer is 1.08 MB: it is fetched when this tool opens, not at load */
    if (a.dental && !toothParts().length) a.dental().then(function () { renderTeeth(); });
    requestAnimationFrame(function () { if (a && a.reframe) a.reframe(); });
  }

  function renderMeasure() {
    var body = $("dbody");
    if (!body) return;
    var rows = [["Distance", "not measured", ""], ["Angle", "not measured", "angle"],
      ["Cobb angle", "not measured", ""], ["Cardiothoracic ratio", "not measured", ""]];
    body.innerHTML = '<p class="dsel">Nothing is measured on this body yet.</p><div class="dlist">' +
      rows.map(function (r) {
        return '<div class="drow"><b>' + r[0] + '</b><span class="sub">' + r[1] + "</span>" +
          (r[2] ? '<button type="button" data-meas="' + r[2] + '">Start</button>' : "") + "</div>";
      }).join("") + "</div>" +
      '<p class="dnote">Angle is the one measurement tool this build has: Start turns it on and it measures on the model. ' +
      "Distance, Cobb angle and the cardiothoracic ratio have no tool here, so they stay not measured rather than showing a number.</p>";
    body.querySelectorAll("[data-meas]").forEach(function (b) {
      b.onclick = function () {
        close();
        var ab = $("angle");
        if (ab && ab.getAttribute("aria-pressed") !== "true") ab.click();
      };
    });
  }
  function openMeasure() {
    var a = api();
    if (!a) return;
    document.body.classList.add("tool");
    measureBar();
    var t = $("dtitle"); if (t) t.textContent = "Measurements";
    var c = $("dclose"); if (c) c.onclick = close;
    renderMeasure();
    requestAnimationFrame(function () { if (a && a.reframe) a.reframe(); });
  }

