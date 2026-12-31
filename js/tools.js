/* RadiEye v232: tools over the one model.
   A tool is a panel that drives the single viewer in index.html through window.RadiEye3D:
   it reads the student's selection, camera and layers, and changes them in place.
   Nothing here loads a model of its own.
   First tool ported: Imaging positions. The other tools keep the legacy route until they are ported. */
(function () {
  "use strict";
  var EX = null, DATA = null, loading = null, showAll = false, bound = false;

  /* The projection's own view: azimuth in degrees from the front, elevation in degrees.
     AP and PA differ in beam direction and patient position, not in the view of the body,
     so both are frontal here and the difference is written out on the card. */
  var VIEW = {
    pa: [0, 0], lat: [90, 0], axial: [0, 12], shoulderap: [15, 0], obl: [45, 0],
    wristpa: [0, 0], lumbarap: [0, 0], abdoerect: [0, 0], ap: [0, 0], kneeap: [0, 0],
    apankle: [0, 0], elbowap: [0, 0], latlumbar: [90, 0], clavap: [0, 0], kneelat: [90, 0]
  };
  /* Which projections belong to a region. Keys are the data.json EX keys. */
  var REGION = {
    chest: ["pa", "lat"], cspine: ["axial"], shoulder: ["shoulderap"], clavicle: ["clavap"],
    elbow: ["elbowap"], wrist: ["wristpa"], hand: ["obl"], lumbar: ["lumbarap", "latlumbar"],
    abdomen: ["abdoerect"], pelvis: ["ap"], knee: ["kneeap", "kneelat"], ankle: ["apankle"]
  };
  /* What each projection frames. These are the model's own mesh names (checked against
     RadiEye3D.parts()), a list where a region is more than one mesh: a chest is both rib cages,
     an elbow is the humerus and the forearm, an ankle is the foot and the lower leg.
     The first name also leads the collimation band (the film follows one mesh), so each list
     starts with the mesh that represents the region itself. pad widens the frame slightly. */
  var FRAME = {
    pa: { names: ["spine_thoracic", "ribs_l", "ribs_r"], pad: 0.9 },
    lat: { names: ["spine_thoracic", "ribs_l", "ribs_r"], pad: 0.9 },
    obl: { names: ["spine_thoracic", "ribs_l", "ribs_r"], pad: 0.9 },
    axial: { names: ["spine_cervical"], pad: 1.0 },
    shoulderap: { names: ["scapula_l", "humerus_l"], pad: 0.95 },
    clavap: { names: ["clavicle_l", "scapula_l"], pad: 0.95 },
    elbowap: { names: ["forearm_l", "humerus_l"], pad: 0.95 },
    wristpa: { names: ["hand_l", "forearm_l"], pad: 0.8 },
    lumbarap: { names: ["spine_lumbar"], pad: 0.95 },
    latlumbar: { names: ["spine_lumbar"], pad: 0.95 },
    abdoerect: { names: ["abdominal_muscles", "liver"], pad: 0.9 },
    ap: { names: ["pelvis"], pad: 0.95 },
    kneeap: { names: ["patella_l"], pad: 1.0 },
    kneelat: { names: ["patella_l"], pad: 1.0 },
    apankle: { names: ["foot_l", "lower_leg_l"], pad: 0.85 }
  };
  /* Part name (the model's own mesh name) to the regions it can be imaged in. */
  var PARTS = [
    [/^(ribs|lung|chest_muscles|intercostals|breast)_/, ["chest"]],
    [/^(sternum|heart|spine_thoracic|thymus|esophagus|trachea|bronchi|pulmonary_vessels|vena_cava_superior|arteries_thorax|veins_thorax)$/, ["chest"]],
    [/^(spine_cervical|spinal_cord|cranial_nerves|larynx|pharynx)$/, ["cspine"]],
    [/^neck_muscles_/, ["cspine"]],
    [/^(skull|mandible|teeth|brain|brainstem|cerebellum|pituitary|salivary_glands|tongue|eye_l|eye_r)$/, []],
    [/^(scapula|rotator_cuff|deltoid|shoulder_muscles|humerus)_/, ["shoulder"]],
    [/^clavicle_/, ["clavicle"]],
    [/^upper_arm_muscles_/, ["elbow"]],
    [/^forearm_/, ["elbow", "wrist"]],
    [/^hand_/, ["hand", "wrist"]],
    [/^(spine_lumbar|abdominal_muscles)$/, ["lumbar"]],
    [/^(back_muscles|iliopsoas)_/, ["lumbar"]],
    [/^(liver|stomach|colon|small_intestine|pancreas|spleen|gallbladder|appendix)$/, ["abdomen"]],
    [/^(kidney|ureter|adrenal)_/, ["abdomen"]],
    [/^(aorta|vena_cava_inferior|arteries_abdomen|veins_abdomen)$/, ["abdomen"]],
    [/^(pelvis|bladder|uterus|prostate|reproductive|vagina|fallopian_tubes|pelvic_floor)$/, ["pelvis"]],
    [/^(gluteal|ovary)_/, ["pelvis"]],
    [/^(femur|patella|quadriceps|hamstrings)_/, ["knee"]],
    [/^(lower_leg|calf|shin_muscles)_/, ["knee", "ankle"]],
    [/^foot_/, ["ankle"]]
  ];

  function $(id) { return document.getElementById(id); }
  function api() { return window.RadiEye3D || null; }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function loadEx() {
    if (EX) return Promise.resolve(EX);
    if (loading) return loading;
    loading = fetch("./data.json", { cache: "force-cache" })
      .then(function (r) { return r.json(); })
      .then(function (d) { DATA = d || {}; EX = (d && d.EX) || {}; REG = (d && d.REG) || {}; return EX; })
      .catch(function () { DATA = {}; EX = {}; REG = {}; return EX; });
    return loading;
  }

  function regionsFor(name) {
    if (!name) return [];
    var out = [];
    PARTS.forEach(function (p) {
      if (p[0].test(name)) p[1].forEach(function (r) { if (out.indexOf(r) < 0) out.push(r); });
    });
    return out;
  }
  function projsFor(name) {
    var out = [];
    regionsFor(name).forEach(function (r) {
      (REGION[r] || []).forEach(function (k) { if (out.indexOf(k) < 0) out.push(k); });
    });
    return out;
  }

  function row(k, p) {
    var specs = (p.specs || []).map(function (s) {
      return "<i>" + esc(s[0]) + "</i><span>" + esc(s[1]) + "</span>";
    }).join("");
    return '<div class="drow" data-proj="' + esc(k) + '">' +
      "<b>" + esc(p.title) + "</b>" +
      '<span class="sub">' + esc(p.summary_en || "") + "</span>" +
      '<div class="kv">' + specs + "</div>" +
      '<span class="sub">Criteria: ' + esc(p.criteria_en || "") + "</span>" +
      '<button type="button" data-apply="' + esc(k) + '">Apply to the model</button>' +
      "</div>";
  }

  function render() {
    var body = $("dbody"), a = api();
    if (!body || !a) return;
    var sel = a.selected();
    var keys = sel ? projsFor(sel.name) : [];
    var all = Object.keys(EX || {});
    var list = (showAll || !keys.length) ? all : keys;
    var head = '<p class="dsel">' + (sel
      ? "Selected on the model: <b>" + esc(sel.label) + "</b>"
      : "Tap a part on the model. The projections for that part come first.") + "</p>";
    if (keys.length) head += '<p class="dnote">' + keys.length + " projection" + (keys.length > 1 ? "s" : "") + " for this part.</p>";
    if (!all.length) {
      body.innerHTML = head + '<p class="dnote">Loading the projection list…</p>';
      return;
    }
    var rows = list.map(function (k) { return EX && EX[k] ? row(k, EX[k]) : ""; }).join("");
    var toggle = '<button type="button" id="dshowall" aria-pressed="' + (showAll ? "true" : "false") + '">' +
      (showAll ? "Only this part" : "Show all 15 projections") + "</button>";
    body.innerHTML = head + '<div class="dlist">' + rows + "</div>" + toggle +
      '<p class="dnote">The model turns to the projection\'s view and shows an X-ray collimated to the part you selected. It cannot show patient positioning, so the position, CR and criteria are written out here. Teaching reference only, not for clinical use.</p>';
    body.querySelectorAll("[data-apply]").forEach(function (b) {
      b.onclick = function () { apply(b.getAttribute("data-apply")); };
    });
    var t = $("dshowall");
    if (t) t.onclick = function () { showAll = !showAll; render(); };
  }

  function apply(k) {
    var a = api(), v = VIEW[k] || [0, 0], p = EX && EX[k];
    if (!a) return;
    /* v368: a projection frames its own region. This passed null, so project() fell back to whatever
       was selected - and with nothing selected it framed the default camera, which put "PA WRIST" over
       a picture of the pelvis and left five others on an empty frame. A projection means a projection,
       so the region is passed every time, whatever the reader has selected. */
    var f = FRAME[k] || {}, have = [];
    try { have = (a.parts() || []).map(function (x) { return x.name; }); } catch (e) { have = []; }
    var names = (f.names || []).filter(function (n) { return have.indexOf(n) >= 0; });
    a.project(v[0], v[1], names.length ? names : null, k, f.pad || 0);
    var r = $("read");
    if (r && p) r.textContent = p.title + " · collimated";
    render();
  }

  /* the drawer sits above the layer bar, not under it: its height is measured, not guessed */
  function measureBar() {
    var bar = $("sheet");
    if (!bar) return;
    var h = Math.round(bar.getBoundingClientRect().height);
    if (h > 0) document.documentElement.style.setProperty("--sheet-h", h + "px");
  }
  function open() {
    var a = api();
    if (!a) return;
    showAll = false;
    measureBar();
    if (!open.bound) { open.bound = true; addEventListener("resize", measureBar); }
    document.body.classList.add("tool");
    var t = $("dtitle");
    if (t) t.textContent = "Imaging positions";
    var c = $("dclose");
    if (c) c.onclick = close;
    if (!bound) { bound = true; a.onSelect(function () { render(); }); }
    render();
    loadEx().then(render);
    requestAnimationFrame(function () { if (a && a.reframe) a.reframe(); });
  }
  function close() {
    document.body.classList.remove("tool");
    var r = $("read");
    if (r) r.textContent = "";
    var a = api();
    if (a && a.reframe) a.reframe();
  }

  /* ---------- 3D layers ----------------------------------------------------
     The five layers the model is built from, with their own opacity, plus the parts
     that sit in the layer of whatever the student has selected. The bar at the bottom
     of the screen and this panel drive the same state through window.RadiEye3D. */
  var LAYERS = [["skin", "Skin"], ["muscles", "Muscles"], ["skeleton", "Bones"], ["organs", "Organs"], ["vessels", "Vessels"]];
  var layBound = false;

  function renderLayers() {
    var body = $("dbody"), a = api();
    if (!body || !a) return;
    var st = a.layers(), sel = a.selected();
    var html = '<p class="dsel">' + (sel
      ? "Selected on the model: <b>" + esc(sel.label) + "</b>"
      : "Tap a part on the model and it shows up here with its own layer.") + "</p>";
    html += '<div class="dlist">';
    LAYERS.forEach(function (p) {
      var k = p[0], n = p[1], v = st[k] || 0, pc = Math.round(v * 100);
      html += '<div class="lrow" data-layer="' + k + '">' +
        '<div class="lhead"><b>' + n + ' <span class="sub">' + (v > 0 ? pc + "%" : "off") + '</span></b>' +
        '<span class="lacts"><button type="button" data-only="' + k + '">Only</button>' +
        '<button type="button" data-tog="' + k + '">' + (v > 0 ? "Hide" : "Show") + "</button></span></div>" +
        '<input type="range" min="0" max="100" step="5" value="' + pc + '" aria-label="' + n + ' opacity"></div>';
    });
    html += "</div>";
    /* the parts of the selected part's layer, or of the first layer that is showing,
       so the panel is useful before anything has been tapped */
    var sys = sel ? sel.sys : (LAYERS.filter(function (p) { return (st[p[0]] || 0) > 0; })[0] || LAYERS[2])[0];
    var list = a.parts().filter(function (p) { return p.sys === sys; }).slice(0, 120);
    if (list.length) {
      html += '<p class="dnote">' + list.length + " parts in the " + esc(sys) +
        " layer. Tap one to put it on the model.</p><div class=\"plist\">" +
        list.map(function (p) {
          return '<button type="button" data-part="' + esc(p.name) + '"' + (sel && p.name === sel.name ? ' aria-pressed="true"' : "") + ">" + esc(p.label) + "</button>";
        }).join("") + "</div>";
    }
    html += '<p class="dnote">The layers are the model\'s own five. This panel and the bar at the bottom of the screen are one state: change it in either place and the other follows.</p>';
    body.innerHTML = html;

    body.querySelectorAll("[data-only]").forEach(function (b) {
      b.onclick = function () { a.onlyLayer(b.getAttribute("data-only")); renderLayers(); };
    });
    body.querySelectorAll("[data-tog]").forEach(function (b) {
      b.onclick = function () {
        var k = b.getAttribute("data-tog"), on = (a.layers()[k] || 0) > 0;
        a.setOpacity(k, on ? 0 : (k === "skin" ? 0.1 : 1));
        renderLayers();
      };
    });
    body.querySelectorAll("input[type=range]").forEach(function (r) {
      r.oninput = function () {
        var k = r.closest(".lrow").getAttribute("data-layer");
        a.setOpacity(k, (+r.value) / 100);
        var head = r.closest(".lrow").querySelector(".sub");
        if (head) head.textContent = +r.value > 0 ? r.value + "%" : "off";
      };
      r.onchange = function () { renderLayers(); };
    });
    body.querySelectorAll("[data-part]").forEach(function (b) {
      b.onclick = function () { a.select(b.getAttribute("data-part")); renderLayers(); };
    });
  }

  function openLayers() {
    var a = api();
    if (!a) return;
    document.body.classList.add("tool");
    measureBar();
    if (!open.bound) { open.bound = true; addEventListener("resize", measureBar); }
    var t = $("dtitle");
    if (t) t.textContent = "3D layers";
    var c = $("dclose");
    if (c) c.onclick = close;
    if (!layBound) {
      layBound = true;
      a.onSelect(function () { if (document.body.classList.contains("tool") && $("dtitle") && $("dtitle").textContent === "3D layers") renderLayers(); });
      if (a.onLayers) a.onLayers(function () { if (document.body.classList.contains("tool") && $("dtitle") && $("dtitle").textContent === "3D layers") renderLayers(); });
    }
    renderLayers();
    requestAnimationFrame(function () { if (a && a.reframe) a.reframe(); });
  }

  /* ---------- 3D imaging ---------------------------------------------------
     One accumulation pass, three weightings, acting on whatever the student has selected.
     The model is surface geometry, so these read like each modality without being slices. */
  var MODS = [
    ["xray", "X-ray", "Bone and air weighted: what a plain film shows."],
    ["ct", "CT", "Bone weighted hard, soft tissue flattened to grey: a CT window."],
    ["mri", "MRI", "Soft tissue weighted, bone dark: a T1-like window."]
  ];
  var imgBound = false;

  var imgSlice = false, imgDepth = 50;

  function renderImaging() {
    var body = $("dbody"), a = api();
    if (!body || !a) return;
    var sel = a.selected(), cur = a.modality ? a.modality() : "xray";
    var st = a.slice ? a.slice() : { on: false, depth: .5 };
    imgSlice = !!st.on;
    var html = '<p class="dsel">' + (sel
      ? "Selected on the model: <b>" + esc(sel.label) + "</b>"
      : "Nothing selected: the field covers the whole body. Tap a part to narrow it.") + "</p>";
    html += '<div class="dlist">';
    MODS.forEach(function (m) {
      html += '<div class="drow"><b>' + m[1] + "</b><span class=\"sub\">" + esc(m[2]) + "</span>" +
        '<button type="button" data-mod="' + m[0] + '"' + (cur === m[0] && !imgSlice ? ' aria-pressed="true"' : "") + ">" +
        (cur === m[0] && !imgSlice ? "Showing" : "Show " + m[1]) + "</button></div>";
    });
    html += "</div>";
    html += '<div class="drow"><b>Cut a plane through it</b>' +
      '<span class="sub">' + (imgSlice
        ? "The model is cut at the depth below and the near half is taken away, so you look into the body. Rotate or zoom and the cut follows your view."
        : "Take a section through the part instead of a projection: a plane at the depth you choose.") + "</span>" +
      (imgSlice ? '<label class="sub" style="display:flex;align-items:center;gap:8px">Depth<input type="range" min="0" max="100" step="1" value="' + Math.round((st.depth || .5) * 100) + '" data-depth aria-label="Cut depth" style="flex:1"></label>' : "") +
      '<button type="button" data-slice="' + (imgSlice ? "off" : "on") + '">' + (imgSlice ? "Stop the cut" : "Cut a plane") + "</button></div>";
    html += '<p class="dnote">' + (imgSlice
      ? "What you see in a cut is the model's surface where the plane passes through it: the shape of the organs and bones at that depth, which is what a section shows. It is not a CT or MRI image: the model holds no voxel data, so there is no grey tissue texture inside the cut."
      : "The field is drawn where the selected part is, so the modality is applied to that part and not to a second body. These three are weighted renderings of the model's surface that read like each modality; they are not voxel slices. Cut a plane through the part for a real section.") + "</p>";
    body.innerHTML = html;
    body.querySelectorAll("[data-mod]").forEach(function (b) {
      b.onclick = function () {
        var k = b.getAttribute("data-mod"), m = MODS.filter(function (x) { return x[0] === k; })[0];
        if (a.sliceOn && imgSlice) a.sliceOn(false);
        a.setModality(k);
        var r = $("read");
        if (r) r.textContent = (m ? m[1] : k) + " · collimated";
        renderImaging();
      };
    });
    var sb = body.querySelector("[data-slice]");
    if (sb) sb.onclick = function () {
      var on = sb.getAttribute("data-slice") === "on";
      if (a.sliceOn) a.sliceOn(on);
      var r = $("read");
      if (r) r.textContent = on ? "Section · cut plane" : "";
      renderImaging();
      if (on && a.sliceDepth) a.sliceDepth((imgDepth || 50) / 100);
    };
    var sd = body.querySelector("[data-depth]");
    if (sd) sd.oninput = function () {
      imgDepth = +sd.value || 50;
      if (a.sliceDepth) a.sliceDepth(imgDepth / 100);
    };
  }

  function openImaging() {
    var a = api();
    if (!a) return;
    document.body.classList.add("tool");
    measureBar();
    if (!open.bound) { open.bound = true; addEventListener("resize", measureBar); }
    var t = $("dtitle");
    if (t) t.textContent = "3D imaging";
    var c = $("dclose");
    if (c) c.onclick = close;
    if (!imgBound) {
      imgBound = true;
      a.onSelect(function () { if (document.body.classList.contains("tool") && $("dtitle") && $("dtitle").textContent === "3D imaging") renderImaging(); });
    }
    renderImaging();
    requestAnimationFrame(function () { if (a && a.reframe) a.reframe(); });
  }


  /* ---------- Imaging lab --------------------------------------------------
     The stored images, by the organ the student has selected on the model, with
     their own captions, authors and licences. The reverse direction matters as
     much: every image can put its organ back on the one model. */
  /* The model's meshes are finer than the organs the images are filed under, so
     an organ owns every mesh that belongs to it. */
  var ORGAN_MESH = {
    abdominal_muscles: ["abdominal_muscles"], adrenal: ["adrenal_l", "adrenal_r"], aorta: ["aorta"],
    appendix: ["appendix"], back_muscles: ["back_muscles_l", "back_muscles_r"], bladder: ["bladder"],
    bowel: ["colon", "small_intestine"], brain: ["brain"], calf: ["calf_l", "calf_r"],
    carotid: ["carotid_l", "carotid_r"], cerebellum: ["cerebellum"], cervical_spine: ["spine_cervical"],
    clavicle: ["clavicle_l", "clavicle_r"], coronary_arteries: ["coronary_arteries"],
    deltoid: ["deltoid_l", "deltoid_r"], diaphragm: ["diaphragm"], esophagus: ["esophagus"],
    femur: ["femur_l", "femur_r"], forearm: ["forearm_l", "forearm_r"],
    forearm_muscles: ["forearm_muscles_l", "forearm_muscles_r"], gallbladder: ["gallbladder"],
    gluteal: ["gluteal_l", "gluteal_r"], hamstrings: ["hamstrings_l", "hamstrings_r"],
    hand_bones: ["hand_l", "hand_r"], heart: ["heart"], humerus: ["humerus_l", "humerus_r"],
    kidneys: ["kidney_l", "kidney_r"], knee_leg: ["patella_l", "patella_r", "lower_leg_l", "lower_leg_r"],
    liver: ["liver"], lumbar_spine: ["spine_lumbar"], lungs: ["lung_l", "lung_r", "bronchi"],
    mandible: ["mandible"], pancreas: ["pancreas"], pectorals: ["chest_muscles_l", "chest_muscles_r"],
    pelvis: ["pelvis"], pulmonary_vessels: ["pulmonary_vessels"], quadriceps: ["quadriceps_l", "quadriceps_r"],
    ribs_sternum: ["ribs_l", "ribs_r", "sternum"], rotator_cuff: ["rotator_cuff_l", "rotator_cuff_r"],
    scapula: ["scapula_l", "scapula_r"], skull: ["skull"], spinal_cord: ["spinal_cord"], spleen: ["spleen"],
    stomach: ["stomach"], thoracic_spine: ["spine_thoracic"], thyroid: [], trachea: ["trachea"],
    trapezius: ["trapezius_l", "trapezius_r"],
    upper_arm_muscles: ["upper_arm_muscles_l", "upper_arm_muscles_r"],
    vena_cava: ["vena_cava_inferior", "vena_cava_superior"]
  };
  var MESH_ORGAN = {};
  var REG = {};
  Object.keys(ORGAN_MESH).forEach(function (o) { ORGAN_MESH[o].forEach(function (m) { MESH_ORGAN[m] = o; }); });
  var MOD_ORDER = ["X-ray", "CT", "MRI", "US", "Contrast"];
  function modName(m) { return m === "US" ? "Ultrasound" : m; }
  function organOf(name) { return (name && MESH_ORGAN[name]) || null; }
  function images() { return (DATA && DATA.IMAGES) || []; }
  function imgsFor(organ) {
    return images().filter(function (x) { return x && x.organ === organ && x.src; });
  }
  function organName(id) {
    var o = ((DATA && DATA.ORGANS) || []).filter(function (x) { return x.id === id; })[0];
    return o ? o.en : String(id || "").replace(/_/g, " ");
  }
  function organsWithImages() {
    var seen = [];
    images().forEach(function (x) { if (x && x.organ && x.src && seen.indexOf(x.organ) < 0) seen.push(x.organ); });
    return seen;
  }

  var labOrgan = "", labMod = "", labSrc = "", labContrast = 100, imgLabBound = false;

  function labChips(host) {
    var ids = organsWithImages();
    var html = '<div class="labs">' + ids.map(function (id) {
      return '<button type="button" data-organ="' + esc(id) + '"' + (id === labOrgan ? ' aria-pressed="true"' : "") + ">" +
        esc(organName(id)) + "</button>";
    }).join("") + "</div>";
    return html;
  }

  function renderImagingLab() {
    var body = $("dbody"), a = api();
    if (!body || !a) return;
    var sel = a.selected(), names = a.selectedNames ? a.selectedNames() : (sel ? [sel.name] : []);
    var organ = "";
    names.forEach(function (n) { if (!organ && organOf(n)) organ = organOf(n); });
    if (organ) labOrgan = organ;
    var mine = labOrgan ? imgsFor(labOrgan) : [];
    var html = '<p class="dsel">' + (sel
      ? "Selected on the model: <b>" + esc(sel.label) + "</b>" + (names.length > 1 ? " (" + names.length + " parts)" : "")
      : "Tap a part on the model. The images stored for that organ come up here.") + "</p>";

    if (!images().length) {
      body.innerHTML = html + '<p class="dnote">Loading the image library…</p>';
      return;
    }

    if (labOrgan && mine.length) {
      var mods = MOD_ORDER.filter(function (m) { return mine.some(function (x) { return x.modality === m; }); });
      mine.forEach(function (x) { if (mods.indexOf(x.modality) < 0) mods.push(x.modality); });
      if (mods.indexOf(labMod) < 0) labMod = mods[0];
      var pool = mine.filter(function (x) { return x.modality === labMod; });
      var pick = pool.filter(function (x) { return x.src === labSrc; })[0] || pool[0];
      labSrc = pick.src;
      var idx = pool.indexOf(pick) + 1;
      html += '<div class="labtabs" role="tablist">' + mods.map(function (m) {
        var n = mine.filter(function (x) { return x.modality === m; }).length;
        return '<button type="button" role="tab" data-mod="' + esc(m) + '" aria-pressed="' + (m === labMod ? "true" : "false") + '">' +
          esc(modName(m)) + (n > 1 ? " " + n : "") + "</button>";
      }).join("") + "</div>";
      html += '<div class="labstage"><img alt="' + esc(pick.caption || modName(labMod)) + '" src="' + esc(pick.src) +
        '" style="filter:contrast(' + labContrast + '%)"></div>';
      html += '<div class="drow"><b>' + esc(modName(labMod)) + " · " + esc(organName(labOrgan)) +
        (pool.length > 1 ? " · " + idx + " / " + pool.length : "") + "</b>" +
        (pick.caption ? '<span class="sub">' + esc(pick.caption) + "</span>" : "") +
        '<label class="sub" style="display:flex;align-items:center;gap:8px">Contrast' +
        '<input type="range" min="60" max="150" step="1" value="' + labContrast + '" data-labcontrast aria-label="Contrast" style="flex:1"></label>' +
        '<button type="button" data-onmodel="' + esc(labOrgan) + '">Show it on the model</button></div>';
      var cred = [pick.author || pick.source || "", pick.licence || ""].filter(Boolean).join(" · ");
      html += '<p class="labcred">' + esc(cred) +
        (pick.licence_url ? ' · <a href="' + esc(pick.licence_url) + '" target="_blank" rel="noopener">licence</a>' : "") +
        (pick.page ? ' · <a href="' + esc(pick.page) + '" target="_blank" rel="noopener">source image</a>' : "") + "</p>";
      if (!(ORGAN_MESH[labOrgan] || []).length) {
        html += '<p class="dnote">This organ has no separate mesh on the model, so the images stand on their own here.</p>';
      }
      html += '<p class="dnote">Stored reference images, each under its own licence and shown with its author. They are not generated from the model: the model shows where the organ is, the image shows what it looks like. Teaching reference only.</p>';
      html += '<p class="dnote">Other organs with images</p>' + labChips();
    } else if (labOrgan) {
      html += '<p class="dnote">No stored image for <b>' + esc(organName(labOrgan)) + "</b> yet. Nothing is invented to fill the gap.</p>";
      html += '<p class="dnote">Pick an organ that has images</p>' + labChips();
    } else {
      html += '<p class="dnote">Pick an organ and its stored images open here.</p>' + labChips();
    }
    body.innerHTML = html;

    body.querySelectorAll("[data-mod]").forEach(function (b) {
      b.onclick = function () { labMod = b.getAttribute("data-mod"); labSrc = ""; renderImagingLab(); };
    });
    body.querySelectorAll("[data-organ]").forEach(function (b) {
      b.onclick = function () {
        var id = b.getAttribute("data-organ"), meshes = ORGAN_MESH[id] || [];
        labOrgan = id; labMod = ""; labSrc = "";
        if (meshes.length && a.selectMany) a.selectMany(meshes);
        renderImagingLab();
      };
    });
    var sl = body.querySelector("[data-labcontrast]");
    if (sl) sl.oninput = function () {
      labContrast = +sl.value || 100;
      var im = body.querySelector(".labstage img");
      if (im) im.style.filter = "contrast(" + labContrast + "%)";
    };
    var om = body.querySelector("[data-onmodel]");
    if (om) om.onclick = function () {
      var meshes = ORGAN_MESH[om.getAttribute("data-onmodel")] || [];
      if (meshes.length && a.selectMany) a.selectMany(meshes);
    };
  }

  function openImagingLab() {
    var a = api();
    if (!a) return;
    labOrgan = ""; labMod = ""; labSrc = "";
    document.body.classList.add("tool");
    measureBar();
    if (!open.bound) { open.bound = true; addEventListener("resize", measureBar); }
    var t = $("dtitle");
    if (t) t.textContent = "Imaging lab";
    var c = $("dclose");
    if (c) c.onclick = close;
    if (!imgLabBound) {
      imgLabBound = true;
      a.onSelect(function () {
        if (document.body.classList.contains("tool") && $("dtitle") && $("dtitle").textContent === "Imaging lab") { labMod = ""; labSrc = ""; renderImagingLab(); }
      });
    }
    renderImagingLab();
    if (innerWidth <= 820) { var rb0 = $("reset"); if (rb0) rb0.click(); }
    loadEx().then(renderImagingLab);
    requestAnimationFrame(function () { if (a && a.reframe) a.reframe(); });
  }


  /* ---------- Modality ladders ---------------------------------------------
     One pathology, seen through the modalities in the order a student meets them.
     The content is the verified ladder set, each step with its own author, licence
     and what it cannot show. The model stays behind the panel; this is reading. */
  var LAD = null, ladLoad = null, ladId = "", ladBound = false;

  function loadLadders() {
    if (LAD) return Promise.resolve(LAD);
    if (ladLoad) return ladLoad;
    ladLoad = fetch("./content/ladders.json", { cache: "force-cache" })
      .then(function (r) { return r.json(); })
      .then(function (d) { LAD = (d && d.ladders) || []; return LAD; })
      .catch(function () { LAD = []; return LAD; });
    return ladLoad;
  }

  function ladderDetail(L) {
    var html = '<div class="drow"><b>' + esc(L.pathology) + "</b>" +
      '<span class="sub">' + L.steps.length + " step" + (L.steps.length > 1 ? "s" : "") +
      (L.same_patient ? " · one patient through every modality" : "") + "</span>" +
      '<button type="button" data-ladback="1">All ladders</button></div>';
    L.steps.forEach(function (st, i) {
      var img = st.file ? './' + esc(st.file) : (st.remote_src ? esc(st.remote_src) : "");
      html += '<div class="drow"><b>' + (i + 1) + ". " + esc(st.modality_display || st.modality) + "</b>";
      if (img) html += '<div class="labstage"><img alt="' + esc(st.modality_display || st.modality) + '" src="' + img + '" loading="lazy"></div>';
      else html += '<span class="sub">Image not supplied for this step.</span>';
      html += '<span class="sub"><b>Shows:</b> ' + esc(st.shows) + "</span>" +
        '<span class="sub"><b>Cannot show:</b> ' + esc(st.cannot_show) + "</span>" +
        (st.wrongly_expected ? '<span class="sub"><b>Commonly expected wrongly:</b> ' + esc(st.wrongly_expected) + "</span>" : "") +
        (st.note ? '<span class="sub">' + esc(st.note) + "</span>" : "") +
        '<p class="labcred">' + esc(st.author || "") + (st.author ? " · " : "") +
        (st.licence_url ? '<a href="' + esc(st.licence_url) + '" target="_blank" rel="noopener">' + esc(st.licence || "licence") + "</a>" : esc(st.licence || "")) +
        (st.source_url ? ' · <a href="' + esc(st.source_url) + '" target="_blank" rel="noopener">source</a>' : "") + "</p></div>";
    });
    if (L.credit_line) html += '<p class="labcred">' + esc(L.credit_line) + "</p>";
    var links = [L.article ? '<a href="' + esc(L.article) + '" target="_blank" rel="noopener">Article</a>' : "",
      L.doi ? '<a href="' + esc(L.doi) + '" target="_blank" rel="noopener">DOI</a>' : ""].filter(Boolean).join(" · ");
    if (links) html += '<p class="labcred">' + links + "</p>";
    return html;
  }

  function renderLadders() {
    var body = $("dbody");
    if (!body) return;
    if (!LAD) { body.innerHTML = '<p class="dnote">Loading the ladders…</p>'; return; }
    if (ladId) {
      var L = LAD.filter(function (x) { return x.id === ladId; })[0];
      if (L) {
        body.innerHTML = ladderDetail(L);
        var back = body.querySelector("[data-ladback]");
        if (back) back.onclick = function () { ladId = ""; renderLadders(); };
        return;
      }
      ladId = "";
    }
    body.innerHTML = '<p class="dsel">One case through X-ray, CT and MRI, in the order a student meets them. ' +
      LAD.length + " ladders, each with its own authors and licences.</p>" +
      '<div class="dlist">' + LAD.map(function (L) {
        return '<div class="drow"><b>' + esc(L.pathology) + "</b>" +
          '<span class="sub">' + L.steps.map(function (st) { return esc(st.modality_display || st.modality); }).join(" → ") + "</span>" +
          '<button type="button" data-lad="' + esc(L.id) + '">Open the ladder</button></div>';
      }).join("") + "</div>" +
      '<p class="dnote">Every step says what it shows and what it cannot show, because the teaching point is usually the limit of the modality before it. Teaching reference only.</p>';
    body.querySelectorAll("[data-lad]").forEach(function (b) {
      b.onclick = function () { ladId = b.getAttribute("data-lad"); renderLadders(); };
    });
  }

  function openLadders() {
    var a = api();
    if (!a) return;
    ladId = "";
    document.body.classList.add("tool");
    measureBar();
    if (!open.bound) { open.bound = true; addEventListener("resize", measureBar); }
    var t = $("dtitle");
    if (t) t.textContent = "Modality ladders";
    var c = $("dclose");
    if (c) c.onclick = close;
    renderLadders();
    loadLadders().then(renderLadders);
    requestAnimationFrame(function () { if (a && a.reframe) a.reframe(); });
  }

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

  /* ---------- Quiz ----------------------------------------------------------
     The positioning error set: a bad film, what is wrong with it, and why. One
     question at a time, answered on the panel, scored as you go. */
  var qz = { i: 0, pick: -1, right: 0, done: 0 };

  /* v242: the quiz drew only the six positioning faults, while the data carries a question on
     every organ as well. The pool is now the six film faults plus both organ questions for all
     fifty organs, and each item's options are shuffled once per session with the answer index
     remapped, so the right answer is not always in the same place. */
  var quizPool = null, quizSet = null, QUIZ_N = 10;
  function shuffleIdx(n) {
    var idx = [];
    for (var i = 0; i < n; i++) idx.push(i);
    for (var i = n - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = idx[i]; idx[i] = idx[j]; idx[j] = t; }
    return idx;
  }
  function quizOrder(q) {
    if (!q.order) q.order = shuffleIdx(q.opts.length);
    return q.order.map(function (i) { return q.opts[i]; });
  }
  function quizAnswerAt(q) { return quizOrder(q).indexOf(q.ansText); }
  function shuffleOpts(opts, ans) {
    var idx = shuffleIdx(opts.length);
    return { opts: idx.map(function (i) { return opts[i]; }), ans: idx.indexOf(ans) };
  }
  /* the whole bank: the six film faults plus both organ questions for all fifty organs */
  function quizPoolBuild() {
    if (quizPool) return quizPool;
    /* do not cache a pool built before the data arrived: it would lock the quiz to the six
       film faults for the whole session */
    if (!DATA || !((DATA.ORGANS || []).length)) return [];
    var out = [];
    ((DATA && DATA.ERR_CASES) || []).forEach(function (q) {
      if (!q || !q.opts || typeof q.ans !== "number") return;
      out.push({ proj: q.proj, scenario: q.scenario, opts: q.opts, ans: q.ans, why: q.why });
    });
    ((DATA && DATA.ORGANS) || []).forEach(function (o) {
      [o.q, o.q2].forEach(function (qq) {
        if (!qq || !qq.text || !qq.opts || typeof qq.ans !== "number") return;
        out.push({ proj: o.en || o.id, scenario: qq.text, opts: qq.opts, ans: qq.ans, why: qq.exp || "" });
      });
    });
    quizPool = out;
    return quizPool;
  }
  /* one sitting is ten questions drawn at random from the bank, with the options shuffled */
  function quizItems() {
    if (quizSet) return quizSet;
    var all = quizPoolBuild();
    if (!all.length) return [];
    quizSet = shuffleIdx(all.length).slice(0, Math.min(QUIZ_N, all.length)).map(function (i) {
      var q = all[i];
      /* v244: the bank stores the right answer at index 0 in all hundred questions, so the panel
         keeps the answer as its text and draws its own order, held per question. */
      return { proj: q.proj, scenario: q.scenario, opts: q.opts.slice(), ansText: String(q.opts[q.ans]), why: q.why, order: null };
    });
    return quizSet;
  }

  function renderQuiz() {
    var body = $("dbody");
    if (!body) return;
    var items = quizItems();
    if (!items.length) { body.innerHTML = '<p class="dnote">Loading the questions…</p>'; return; }
    if (qz.i >= items.length) {
      body.innerHTML = '<p class="dsel">Done: <b>' + qz.right + " / " + items.length + "</b> right.</p>" +
        '<button type="button" id="dquizagain">Start again</button>' +
        '<p class="dnote">Ten questions drawn from the film faults and the organ bank. Start again for a fresh ten.</p>';
      var ag = $("dquizagain");
      if (ag) ag.onclick = function () { qz = { i: 0, pick: -1, right: 0, done: 0 }; quizSet = null; renderQuiz(); };
      return;
    }
    var q = items[qz.i];
    var html = '<p class="dsel">Question ' + (qz.i + 1) + " of " + items.length +
      (qz.done ? " · " + qz.right + " right so far" : "") + "</p>" +
      '<div class="drow"><b>' + esc(q.proj || "") + "</b><span class=\"sub\">" + esc(q.scenario || "") + "</span></div>";
    var shown = quizOrder(q), right = quizAnswerAt(q);
    /* answered: the verdict comes before the options, so it is read without scrolling */
    if (qz.pick >= 0) {
      html += '<div class="drow"><b>' + (qz.pick === right ? "Right." : "Not quite. The answer is " + String.fromCharCode(65 + right) + ".") + "</b>" +
        '<span class="sub">' + esc(q.why || "") + "</span>" +
        '<button type="button" id="dquiznext">' + (qz.i + 1 >= items.length ? "See the score" : "Next question") + "</button></div>";
    }
    html += '<div class="dlist">' + shown.map(function (o, k) {
      var btn = "";
      if (qz.pick < 0) btn = '<button type="button" data-opt="' + k + '">Choose</button>';
      else if (k === right) btn = '<button type="button" aria-pressed="true">Correct answer</button>';
      else if (k === qz.pick) btn = '<button type="button" aria-pressed="false">Your answer</button>';
      return '<div class="drow"><span class="sub">' + String.fromCharCode(65 + k) + ". " + esc(o) + "</span>" + btn + "</div>";
    }).join("") + "</div>";
    body.innerHTML = html;
    body.querySelectorAll("[data-opt]").forEach(function (b) {
      b.onclick = function () {
        if (qz.pick >= 0) return;
        qz.pick = +b.getAttribute("data-opt");
        qz.done = 1;
        /* marked on the text of the option, never on the slot the bank stored it in */
        if (shown[qz.pick] === q.ansText) qz.right++;
        renderQuiz();
      };
    });
    var nx = $("dquiznext");
    if (nx) nx.onclick = function () { qz.i++; qz.pick = -1; renderQuiz(); };
  }

  function openQuiz() {
    var a = api();
    if (!a) return;
    qz = { i: 0, pick: -1, right: 0, done: 0 };
    document.body.classList.add("tool");
    measureBar();
    if (!open.bound) { open.bound = true; addEventListener("resize", measureBar); }
    var t = $("dtitle");
    if (t) t.textContent = "Quiz";
    var c = $("dclose");
    if (c) c.onclick = close;
    renderQuiz();
    loadEx().then(renderQuiz);
    requestAnimationFrame(function () { if (a && a.reframe) a.reframe(); });
  }


  /* ---------- DICOM ---------------------------------------------------------
     One frame, read on the device, drawn in the panel while the model stays behind it.
     The reader is the one the local viewer already ships (js/dicom.js); this panel is not a
     second viewer, it is the same file opened where the student is already working. */
  var dic = null, dicName = "", dicWL = 0, dicWW = 0, dicInv = false, dicBound = false;
  var dicFrame = 0, dicFrameData = null;

  function dicMeta(d) {
    var rows = [["Modality", d.meta.modality], ["Study", d.meta.study], ["Series", d.meta.series],
      ["Size", d.cols + " x " + d.rows], ["Transfer syntax", d.meta.ts], ["Instance", d.instance || "-"]];
    if (d.frames > 1) rows.push(["Frames", (dicFrame + 1) + " of " + d.frames]);
    if (d.colour) rows.push(["Colour", d.meta.colour || "Colour"]);
    else rows.push(["Window", Math.round(dicWL) + " / " + Math.round(dicWW)]);
    rows.push(["File", dicName || "-"]);
    return rows;
  }

  function renderDicom() {
    var body = $("dbody"), a = api();
    if (!body) return;
    var sel = a && a.selected();
    var html = '<p class="dsel">' + (sel
      ? "Selected on the model: <b>" + esc(sel.label) + "</b>"
      : "Tap a part on the model if you want the anatomy behind this study.") + "</p>";
    html += '<div class="drow"><b>Open a DICOM file</b>' +
      '<span class="sub">Read on this device. Nothing is uploaded and no file leaves the browser.</span>' +
      '<input type="file" id="dcmfile" accept=".dcm,application/dicom,image/*" style="font-size:12px;color:var(--txt)"></div>';
    if (dic) {
      html += '<div class="drow"><div style="display:grid;place-items:center;background:#000;border-radius:12px;overflow:hidden;padding:6px"><canvas id="dcmcv" style="position:static;max-width:100%;max-height:30vh;width:auto;height:auto;display:block"></canvas></div>';
      if (dic.frames > 1) {
        html += '<label class="sub" style="display:flex;align-items:center;gap:8px">Frame <output id="dcmfrn">' + (dicFrame + 1) + '</output> of ' + dic.frames +
          '<input type="range" id="dcmfr" min="0" max="' + (dic.frames - 1) + '" value="' + dicFrame + '" style="flex:1"></label>';
      }
      if (!dic.colour) {
        html += '<label class="sub" style="display:flex;align-items:center;gap:8px">Window<input type="range" id="dcmww" min="1" max="' + Math.max(2, Math.round(dic.max - dic.min)) + '" value="' + Math.round(dicWW) + '" style="flex:1"></label>' +
          '<label class="sub" style="display:flex;align-items:center;gap:8px">Level<input type="range" id="dcmwl" min="' + Math.round(dic.min) + '" max="' + Math.round(dic.max) + '" value="' + Math.round(dicWL) + '" style="flex:1"></label>';
      }
      html += '<div class="kv">' + dicMeta(dic).map(function (r) { return "<i>" + esc(r[0]) + "</i><span>" + esc(r[1]) + "</span>"; }).join("") + "</div>" +
        (dic.colour ? "" : '<button type="button" id="dcminv" aria-pressed="' + (dicInv ? "true" : "false") + '">Invert grey</button>') + '</div>';
    }
    html += '<p class="dnote">The image is drawn where you are already working, at its own resolution. It is not registered to the model: a single file carries no position that ties it to the mesh, so the model shows the anatomy and the image shows the scan. Multi-frame files step with the frame slider; for MPR the full local viewer is still there and still works.</p>' +
      '<p class="dnote"><a href="./dicom-viewer.html" target="_blank" rel="noopener">Open the full local viewer</a></p>';
    body.innerHTML = html;
    body.scrollTop = 0; /* the file control and the selection stay in view, not the tail of the card */
    var f = $("dcmfile");
    if (f) f.onchange = function () {
      var file = f.files && f.files[0];
      if (!file) return;
      dicName = file.name;
      var rd = new FileReader();
      rd.onload = function () {
        var D = window.RadiEyeDicom;
        if (!D) { dic = null; renderDicom(); return; }
        D.parse(rd.result).then(function (d) {
          dic = d; dicWL = d.wl; dicWW = d.ww; dicInv = !!d.invertPhotometric;
          dicFrame = 0; dicFrameData = null;
          renderDicom();
        }).catch(function (e) {
          var b = $("dbody");
          if (b) b.insertAdjacentHTML("afterbegin", '<p class="dnote">That file could not be read: ' + esc(e && e.message) + "</p>");
        });
      };
      rd.readAsArrayBuffer(file);
    };
    if (dic) {
      var cv = $("dcmcv");
      if (cv && window.RadiEyeDicom) window.RadiEyeDicom.render(cv, dic, dicWL, dicWW, dicFrameData);
      var ww = $("dcmww"), wl = $("dcmwl"), iv = $("dcminv"), fr = $("dcmfr"), frn = $("dcmfrn");
      var redraw = function () { if (cv) window.RadiEyeDicom.render(cv, dic, dicWL, dicWW, dicFrameData); };
      if (ww) ww.oninput = function () { dicWW = Math.max(1, +ww.value || 1); redraw(); };
      if (wl) wl.oninput = function () { dicWL = +wl.value || 0; redraw(); };
      if (iv) iv.onclick = function () { dicInv = !dicInv; dic.invertPhotometric = dicInv; iv.setAttribute("aria-pressed", dicInv ? "true" : "false"); redraw(); };
      if (fr) fr.oninput = function () {
        dicFrame = Math.max(0, Math.min(dic.frames - 1, +fr.value || 0));
        if (frn) frn.textContent = String(dicFrame + 1);
        if (!dic.frame) return;
        dic.frame(dicFrame).then(function (f) { dicFrameData = f; redraw(); }).catch(function (e) {
          var b = $("dbody");
          if (b) b.insertAdjacentHTML("afterbegin", '<p class="dnote">That frame could not be drawn: ' + esc(e && e.message) + "</p>");
        });
      };
    }
  }

  function openDicom() {
    var a = api();
    if (!a) return;
    document.body.classList.add("tool");
    measureBar();
    if (!open.bound) { open.bound = true; addEventListener("resize", measureBar); }
    var t = $("dtitle");
    if (t) t.textContent = "DICOM viewer";
    var c = $("dclose");
    if (c) c.onclick = close;
    renderDicom();
    requestAnimationFrame(function () { if (a && a.reframe) a.reframe(); });
  }


  /* ---------- Dissection ---------------------------------------------------
     The depth ladder: superficial to deep, each step a set of layers that stay on.
     It drives the same five layers the bottom bar and the 3D layers panel drive, so
     there is one state, and the model is never cut away from the student. */
  var DISSECT = [
    ["Skin and surface", { skin: .1, muscles: 0, skeleton: 0, organs: 0, vessels: 0 }],
    ["Muscles", { skin: 0, muscles: 1, skeleton: 0, organs: 0, vessels: 0 }],
    ["Muscles and organs", { skin: 0, muscles: .35, skeleton: 0, organs: 1, vessels: 0 }],
    ["Organs and vessels", { skin: 0, muscles: 0, skeleton: 0, organs: 1, vessels: 1 }],
    ["Bones", { skin: 0, muscles: 0, skeleton: 1, organs: 0, vessels: 0 }],
    ["Everything", { skin: .1, muscles: 1, skeleton: 1, organs: 1, vessels: 1 }]
  ];
  var disStep = -1;

  function applyStep(i) {
    var a = api();
    if (!a || !a.setOpacity) return;
    var w = DISSECT[i][1];
    Object.keys(w).forEach(function (k) {
      var v = w[k];
      if (k === "skin") a.setOpacity("skin", v > 0 ? .1 : 0);
      else a.setOpacity(k, v);
    });
    disStep = i;
    renderDissect();
  }

  function renderDissect() {
    var body = $("dbody"), a = api();
    if (!body || !a) return;
    var sel = a.selected(), st = a.layers ? a.layers() : {};
    var html = '<p class="dsel">' + (sel
      ? "Selected on the model: <b>" + esc(sel.label) + "</b>"
      : "Tap a part to dissect around it; the steps work on the whole body otherwise.") + "</p>";
    html += '<p class="dnote">Superficial to deep. Each step sets which layers stay on; the model stays whole and turns as you drive it.</p>';
    html += '<div class="dlist">' + DISSECT.map(function (d, i) {
      var on = disStep === i;
      return '<div class="drow"><b>' + (i + 1) + ". " + esc(d[0]) + "</b>" +
        '<span class="sub">' + Object.keys(d[1]).filter(function (k) { return d[1][k] > 0; }).join(", ") + "</span>" +
        '<button type="button" data-step="' + i + '"' + (on ? ' aria-pressed="true"' : "") + ">" + (on ? "Showing" : "Go to this depth") + "</button></div>";
    }).join("") + "</div>";
    html += '<div class="drow"><b>Layers</b>' + LAYERS.map(function (l) {
      var v = Math.round((st[l[0]] || 0) * 100);
      return '<label class="sub" style="display:flex;align-items:center;gap:8px">' + l[1] +
        '<input type="range" data-lay="' + l[0] + '" min="0" max="100" step="5" value="' + v + '" style="flex:1" aria-label="' + l[1] + ' opacity"></label>';
    }).join("") +
      '<button type="button" id="dxreset">Show everything again</button></div>';
    body.innerHTML = html;
    body.querySelectorAll("[data-step]").forEach(function (b) {
      b.onclick = function () { applyStep(+b.getAttribute("data-step")); };
    });
    body.querySelectorAll("[data-lay]").forEach(function (r) {
      r.oninput = function () {
        var k = r.getAttribute("data-lay"), v = (+r.value || 0) / 100;
        a.setOpacity(k, k === "skin" && v > 0 ? Math.max(.1, v) : v);
        disStep = -1;
      };
    });
    var rs = $("dxreset");
    if (rs) rs.onclick = function () { applyStep(DISSECT.length - 1); };
  }

  function openDissect() {
    var a = api();
    if (!a) return;
    document.body.classList.add("tool");
    measureBar();
    if (!open.bound) { open.bound = true; addEventListener("resize", measureBar); }
    var t = $("dtitle");
    if (t) t.textContent = "Dissection";
    var c = $("dclose");
    if (c) c.onclick = close;
    if (!layBound) {
      layBound = true;
      a.onSelect(function () { if (document.body.classList.contains("tool") && $("dtitle") && $("dtitle").textContent === "Dissection") renderDissect(); });
    }
    renderDissect();
    requestAnimationFrame(function () { if (a && a.reframe) a.reframe(); });
  }

  /* ---------- Spotter -------------------------------------------------------
     A structure is lit on the one model and the student names it. The question is
     built from the model's own parts, so it cannot drift from what is on screen. */
  var sp = { target: "", opts: [], pick: -1, right: 0, asked: 0 };

  function spParts() {
    var a = api();
    if (!a || !a.parts) return [];
    return a.parts().filter(function (p) { return p.name && p.name.indexOf("skin") !== 0; });
  }

  function spAsk(keepTarget) {
    var list = spParts();
    if (!list.length) return;
    var a = api();
    if (!keepTarget || !sp.target) {
      var t = list[Math.floor(Math.random() * list.length)];
      sp.target = t.name;
    }
    var target = list.filter(function (p) { return p.name === sp.target; })[0] || list[0];
    sp.target = target.name;
    /* distractors from the same system first, so the choice is a real one */
    var same = list.filter(function (p) { return p.name !== sp.target && p.sys === target.sys; });
    var other = list.filter(function (p) { return p.name !== sp.target && p.sys !== target.sys; });
    var pool = same.length >= 3 ? same : same.concat(other);
    pool = pool.sort(function () { return Math.random() - .5; }).slice(0, 3);
    sp.opts = [target].concat(pool).sort(function () { return Math.random() - .5; });
    sp.pick = -1;
    if (a.select) a.select(sp.target);
  }

  function renderSpotter() {
    var body = $("dbody"), a = api();
    if (!body || !a) return;
    if (!sp.target) spAsk(false);
    var answered = sp.pick >= 0;
    var target = spParts().filter(function (p) { return p.name === sp.target; })[0];
    var html = '<p class="dsel">' + (target
      ? "The lit structure on the model: <b>what is it?</b>"
      : "The model is still loading its parts.") + "</p>";
    if (answered) {
      html += '<div class="drow"><b>' + (sp.opts[sp.pick].name === sp.target ? "Right." : "Not quite. It is " + esc(target ? target.label : sp.target) + ".") + "</b>" +
        '<span class="sub">Score ' + sp.right + " of " + sp.asked + "</span>" +
        '<button type="button" id="spnext">Next structure</button></div>';
    }
    html += '<div class="dlist">' + sp.opts.map(function (o, i) {
      var btn = "";
      if (!answered) btn = '<button type="button" data-sp="' + i + '">This one</button>';
      else if (o.name === sp.target) btn = '<button type="button" aria-pressed="true">Correct</button>';
      else if (i === sp.pick) btn = '<button type="button" aria-pressed="false">Your answer</button>';
      return '<div class="drow"><span class="sub">' + esc(o.label) + "</span>" + btn + "</div>";
    }).join("") + "</div>";
    html += '<div class="drow"><b>Spot the part you have selected</b>' +
      '<span class="sub">Pick a part on the model, then ask about that one instead of a random structure.</span>' +
      '<button type="button" id="spmine">Ask about my selection</button></div>';
    html += '<p class="dnote">The lit structure is isolated on the one model, so what you name is what you see. Nothing here loads a second body.</p>';
    body.innerHTML = html;
    body.querySelectorAll("[data-sp]").forEach(function (b) {
      b.onclick = function () {
        if (sp.pick >= 0) return;
        sp.pick = +b.getAttribute("data-sp"); sp.asked++;
        if (sp.opts[sp.pick].name === sp.target) sp.right++;
        renderSpotter();
      };
    });
    var nx = $("spnext");
    if (nx) nx.onclick = function () { spAsk(false); renderSpotter(); };
    var mine = $("spmine");
    if (mine) mine.onclick = function () {
      var sel = a.selected();
      if (!sel) { renderSpotter(); return; }
      sp.target = sel.name; spAsk(true); renderSpotter();
    };
  }

  function openSpotter() {
    var a = api();
    if (!a) return;
    sp = { target: "", opts: [], pick: -1, right: 0, asked: 0 };
    document.body.classList.add("tool");
    measureBar();
    if (!open.bound) { open.bound = true; addEventListener("resize", measureBar); }
    var t = $("dtitle");
    if (t) t.textContent = "Spotter";
    var c = $("dclose");
    if (c) c.onclick = close;
    renderSpotter();
    requestAnimationFrame(function () { if (a && a.reframe) a.reframe(); });
  }

  /* ---------- Topics and Articles -------------------------------------------
     Reading, on the same page as the body: the topic can put its region on the
     model, the article opens with its source and licence. No second renderer. */
  var TOPIC_REGION = {
    chest: ["lung_l", "lung_r", "ribs_l", "ribs_r", "heart", "sternum"],
    spine: ["spine_cervical", "spine_thoracic", "spine_lumbar"],
    abdomen: ["liver", "stomach", "colon", "small_intestine", "kidney_l", "kidney_r", "pancreas", "spleen"],
    skull: ["skull", "mandible"]
  };
  var topicId = "", artId = "", feedCache = null;

  function topics() {
    var t = (DATA && DATA.TOPICS) || {};
    return Object.keys(t).map(function (k) { return { id: k, d: t[k] }; });
  }

  function renderTopics() {
    var body = $("dbody"), a = api();
    if (!body) return;
    var list = topics();
    if (!list.length) { body.innerHTML = '<p class="dnote">Loading the topics…</p>'; return; }
    if (topicId) {
      var t = list.filter(function (x) { return x.id === topicId; })[0];
      if (t) {
        var meshes = TOPIC_REGION[t.id] || [];
        var html = '<div class="drow"><b>' + esc(t.d.name) + "</b>" +
          '<span class="sub">' + esc(t.d.summary || "") + "</span>" +
          (t.d.notes ? '<span class="sub">' + esc(t.d.notes) + "</span>" : "") +
          (meshes.length ? '<button type="button" data-topicregion="1">Show this region on the model</button>' : "") +
          '<button type="button" data-topicback="1">All topics</button></div>';
        (t.d.links || []).forEach(function (l) {
          html += '<p class="labcred"><a href="' + esc(l.url) + '" target="_blank" rel="noopener">' + esc(l.label || l.url) + "</a></p>";
        });
        html += '<p class="dnote">Reading only. Where a topic names a region, the button puts that region on the one model so the words and the body are on the same screen.</p>';
        body.innerHTML = html;
        var rg = body.querySelector("[data-topicregion]");
        if (rg) rg.onclick = function () { var m = TOPIC_REGION[t.id] || []; if (m.length && a && a.selectMany) a.selectMany(m); };
        var bk = body.querySelector("[data-topicback]");
        if (bk) bk.onclick = function () { topicId = ""; renderTopics(); };
        return;
      }
      topicId = "";
    }
    body.innerHTML = '<p class="dsel">' + list.length + " topics. Tap one to read it, and where it names a region, to put that region on the model.</p>" +
      '<div class="dlist">' + list.map(function (t) {
        return '<div class="drow"><b>' + esc(t.d.name) + "</b>" +
          '<span class="sub">' + esc(t.d.summary || "") + "</span>" +
          '<button type="button" data-topic="' + esc(t.id) + '">Read</button></div>';
      }).join("") + "</div>";
    body.querySelectorAll("[data-topic]").forEach(function (b) {
      b.onclick = function () { topicId = b.getAttribute("data-topic"); renderTopics(); };
    });
  }

  function openTopics() {
    var a = api();
    if (!a) return;
    topicId = "";
    document.body.classList.add("tool");
    measureBar();
    if (!open.bound) { open.bound = true; addEventListener("resize", measureBar); }
    var t = $("dtitle");
    if (t) t.textContent = "Topics";
    var c = $("dclose");
    if (c) c.onclick = close;
    renderTopics();
    loadEx().then(renderTopics);
    requestAnimationFrame(function () { if (a && a.reframe) a.reframe(); });
  }


  /* The article body is a list of typed blocks, not prose: {p}, {h}, {list}, {img}, {video},
     {links}, {telegram}, {postlink}. Render each one instead of coercing the array. */
  function blocksHtml(blocks) {
    if (!blocks) return "";
    if (typeof blocks === "string") return '<span class="sub">' + esc(blocks) + "</span>";
    return blocks.map(function (b) {
      if (!b || typeof b !== "object") return "";
      if (b.h) return '<b style="display:block;margin:6px 0 0">' + esc(b.h) + "</b>";
      if (b.p) return '<span class="sub">' + esc(b.p) + "</span>";
      if (b.list && b.list.length) return '<ul class="sub" style="margin:4px 0 0;padding-inline-start:18px">' +
        b.list.map(function (li) { return "<li>" + esc(li) + "</li>"; }).join("") + "</ul>";
      if (b.img) return '<span class="sub">Image: ' + esc(b.img.alt || "") + (b.img.caption ? " - " + esc(b.img.caption) : "") + "</span>";
      if (b.video) return '<p class="labcred"><a href="https://www.youtube.com/watch?v=' + esc(b.video.id) + '" target="_blank" rel="noopener">Video: ' + esc(b.video.title || b.video.id) + "</a></p>";
      if (b.links && b.links.length) return '<p class="labcred">' + b.links.map(function (l) {
        return '<a href="' + esc(l.url) + '" target="_blank" rel="noopener">' + esc(l.label || l.url) + "</a>";
      }).join(" · ") + "</p>";
      if (b.telegram) return '<p class="labcred">Telegram post ' + esc(b.telegram) + "</p>";
      if (b.postlink) return '<p class="labcred">Telegram post ' + esc(b.postlink) + "</p>";
      return "";
    }).join("");
  }

  /* v242: an item that points at someone else's work where no licence could be established.
     It opens as an outbound link with a plain line saying it is not ours, and it never shows an
     author name borrowed from the channel. */
  var EXTERNAL_LIC = /^external source/i;

  function approvedArticles() {
    if (!feedCache) return [];
    return (feedCache.articles || []).filter(function (x) { return x && x.status === "approved"; });
  }

  /* One function decides the review state for every surface, so the landing page and the app cannot
     say two different things about the same item. Three states, because two would lie:
       clinical  - a named clinician signed it: clinical_review.date AND clinical_review.reviewers
       editorial - an editorial pass only (links, licences, images): says what was done and what was not
       none      - nothing recorded: pending clinical review
     The old single reviewed_on date recorded an editorial pass with reviewers: null, and reading that
     date as a sign-off is exactly how a site ends up claiming a review it never had. */
  function reviewState(x) {
    var cr = x && x.clinical_review, ec = x && x.editorial_check;
    var names = cr && Array.isArray(cr.reviewers) ? cr.reviewers.filter(Boolean) : [];
    if (cr && cr.date && names.length) return { state: "clinical", label: "Reviewed by " + names.join(", ") + " · " + cr.date };
    if (ec && ec.date) return { state: "editorial", label: "Editorially checked " + ec.date + " · not yet reviewed by a clinician" };
    return { state: "none", label: "Pending clinical review" };
  }
  function reviewBadge(x) {
    var s = reviewState(x);
    return '<span class="rvbadge ' + s.state + '">' + esc(s.label) + "</span>";
  }

  function renderArticles() {
    var body = $("dbody");
    if (!body) return;
    if (!feedCache) {
      body.innerHTML = '<p class="dnote">Loading the articles…</p>';
      fetch("./content/feed.json", { cache: "force-cache" }).then(function (r) { return r.json(); })
        .then(function (d) { feedCache = d || {}; renderArticles(); })
        .catch(function () { feedCache = {}; renderArticles(); });
      return;
    }
    var list = approvedArticles();
    if (artId) {
      var one = list.filter(function (x) { return x.id === artId; })[0];
      if (one) {
        var ext = EXTERNAL_LIC.test(one.licence || "");
        var extHttps = ext && /^https:\/\//i.test(one.url || "");
        var html = '<div class="drow"><b>' + esc(one.title) + "</b>" + reviewBadge(one) +
          '<span class="sub">' + esc([one.topic, one.date, one.reading_minutes ? one.reading_minutes + " min" : ""].filter(Boolean).join(" · ")) + "</span>" +
          (one.summary_en ? '<span class="sub">' + esc(one.summary_en) + "</span>" : "") +
          (ext
            ? (one.summary_ar ? '<span class="sub" dir="rtl" lang="ar">' + esc(one.summary_ar) + "</span>" : "") +
              '<p class="dnote">External source: this links to work published elsewhere. It was not written for RadiEye and is not hosted here.</p>' +
              (extHttps ? '<a class="art-link" href="' + esc(one.url) + '" target="_blank" rel="noopener noreferrer">Open the source \u2197</a>' : "")
            : blocksHtml(one.body)) +
          '<button type="button" data-artback="1">All articles</button></div>' +
          '<p class="labcred">' + esc(one.source || "") + (one.licence ? " · " + esc(one.licence) : "") + "</p>";
        body.innerHTML = html;
        var bk = body.querySelector("[data-artback]");
        if (bk) bk.onclick = function () { artId = ""; renderArticles(); };
        return;
      }
      artId = "";
    }
    body.innerHTML = '<p class="dsel">' + list.length + " approved articles, each with its own source and licence.</p>" +
      '<div class="dlist">' + list.map(function (x) {
        return '<div class="drow"><b>' + esc(x.title) + "</b>" + reviewBadge(x) +
          '<span class="sub">' + esc([x.topic, x.reading_minutes ? x.reading_minutes + " min" : ""].filter(Boolean).join(" · ")) + "</span>" +
          '<button type="button" data-art="' + esc(x.id) + '">Read</button></div>';
      }).join("") + "</div>";
    body.querySelectorAll("[data-art]").forEach(function (b) {
      b.onclick = function () { artId = b.getAttribute("data-art"); renderArticles(); };
    });
  }

  function openArticles() {
    var a = api();
    if (!a) return;
    artId = "";
    document.body.classList.add("tool");
    measureBar();
    if (!open.bound) { open.bound = true; addEventListener("resize", measureBar); }
    var t = $("dtitle");
    if (t) t.textContent = "Articles";
    var c = $("dclose");
    if (c) c.onclick = close;
    renderArticles();
    requestAnimationFrame(function () { if (a && a.reframe) a.reframe(); });
  }

  /* ---------- Movement and Progress -----------------------------------------
     Movement is the reference range per joint, with the joint put on the model, so a
     student reads the numbers against the body. It does not animate: his tree has no
     pose rig, and a panel that claimed to move the body would be lying.
     Progress is this session only, honestly labelled: quiz and spotter scores as they
     happen, nothing stored, nothing invented. */
  var JOINT_MESH = {
    neck: ["spine_cervical"], back: ["spine_lumbar"],
    shoulder: ["humerus_l", "humerus_r", "scapula_l", "scapula_r", "clavicle_l", "clavicle_r"],
    elbow: ["humerus_l", "humerus_r", "forearm_l", "forearm_r"],
    wrist: ["hand_l", "hand_r", "forearm_l", "forearm_r"],
    hip: ["pelvis", "femur_l", "femur_r"], knee: ["patella_l", "patella_r", "femur_l", "femur_r", "lower_leg_l", "lower_leg_r"],
    ankle: ["foot_l", "foot_r", "lower_leg_l", "lower_leg_r"]
  };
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
    var html = '<p class="dsel">This session, on this device.</p>';
    html += '<div class="dlist">' +
      '<div class="drow"><b>Spotter</b><span class="sub">' + (sp.asked ? sp.right + " right of " + sp.asked + " asked" : "nothing asked yet") + "</span></div>" +
      '<div class="drow"><b>Quiz</b><span class="sub">' + (qz.done ? qz.right + " right of " + qz.i + (qz.pick >= 0 ? "" : "") + " answered" : "nothing answered yet") + "</span></div>" +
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

  /* ---------- Body Lab ------------------------------------------------------
     Lab-day / Lab-night: the six modes down the left, the stage in the middle,
     the lessons by bone on the right. Each mode is something that already works,
     shown in the comp's layout; the stage is the one model, never a second one.
     On a phone the six modes become a row and the lessons a sheet, as the Phone
     artboards stack their cards. */
  var LAB_MODES = [
    ["move", "Move", "ic-move"], ["pose", "Pose", "ic-poses"], ["condition", "Condition", "ic-condition"],
    ["movement", "Movement", "ic-positioning"], ["physiology", "Physiology", "ic-physiology"], ["lessons", "Lessons", "ic-bone"]
  ];
  var LAB_BONES = [
    ["Skull", ["skull", "mandible"]], ["Spine", ["spine_cervical", "spine_thoracic", "spine_lumbar"]],
    ["Ribs", ["ribs_l", "ribs_r", "sternum"]], ["Pelvis", ["pelvis"]],
    ["Upper limb", ["humerus_l", "humerus_r", "scapula_l", "scapula_r", "forearm_l", "forearm_r", "hand_l", "hand_r"]],
    ["Lower limb", ["femur_l", "femur_r", "patella_l", "patella_r", "lower_leg_l", "lower_leg_r", "foot_l", "foot_r"]]
  ];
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
    /* the tool route in the page scope is not a global, so the door has a fallback that cannot fail
       silently: the app reads #tool=poses from its own hash and opens the pose tool. */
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
    /* v273: the record has a door of its own, with the count on it, so it is never invisible */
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
      location.search = "?sex=" + to + "&lab=1";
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
        var ok = labSelect(TOPIC_REGION[tid] || [], tid);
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

  var FDI_UP = [18, 17, 16, 15, 14, 13, 12, 11, 21, 22, 23, 24, 25, 26, 27, 28];
  var FDI_LO = [48, 47, 46, 45, 44, 43, 42, 41, 31, 32, 33, 34, 35, 36, 37, 38];
  var FDI_QUAD = { 1: "upper right", 2: "upper left", 3: "lower left", 4: "lower right" };
  var FDI_POS = { 1: "central incisor", 2: "lateral incisor", 3: "canine", 4: "first premolar",
    5: "second premolar", 6: "first molar", 7: "second molar", 8: "third molar" };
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

  /* ---------- Review due: a real scheduler -----------------------------------
     Cards live in IndexedDB on this device, nothing is uploaded. A card is one
     question from data.json; answering it sets the next due date (short after a
     miss, longer after each correct answer). The screen shows what is due now and
     says plainly when nothing has been answered yet. */
  var RV_DB = "radieye-review", RV_STORE = "cards", rvDb = null, rvBusy = false;
  function rvOpen() {
    return new Promise(function (res, rej) {
      if (rvDb) return res(rvDb);
      var r = indexedDB.open(RV_DB, 1);
      r.onupgradeneeded = function () {
        var db = r.result;
        if (!db.objectStoreNames.contains(RV_STORE)) db.createObjectStore(RV_STORE, { keyPath: "id" });
      };
      r.onsuccess = function () { rvDb = r.result; res(rvDb); };
      r.onerror = function () { rej(r.error); };
    });
  }
  function rvAll() {
    return rvOpen().then(function (db) {
      return new Promise(function (res) {
        var q = db.transaction(RV_STORE).objectStore(RV_STORE).getAll();
        q.onsuccess = function () { res(q.result || []); };
        q.onerror = function () { res([]); };
      });
    }).catch(function () { return []; });
  }
  function rvPut(card) {
    return rvOpen().then(function (db) {
      return new Promise(function (res) {
        var w = db.transaction(RV_STORE, "readwrite").objectStore(RV_STORE).put(card);
        w.onsuccess = function () { res(); };
        w.onerror = function () { res(); };
      });
    }).catch(function () {});
  }
  /* every question the data holds becomes a card the first time the screen is opened */
  function rvDeck() {
    var out = [], org = (DATA && DATA.ORGANS) || [];
    org.forEach(function (o) {
      if (o.q && o.q.text) out.push({ id: o.id + ":q1", organ: o.id, organName: o.en, q: o.q.text, opts: o.q.opts, ans: o.q.ans, ansText: String(o.q.opts[o.q.ans]) });
      if (o.q2 && o.q2.text) out.push({ id: o.id + ":q2", organ: o.id, organName: o.en, q: o.q2.text, opts: o.q2.opts, ans: o.q2.ans, ansText: String(o.q2.opts[o.q2.ans]) });
    });
    return out;
  }
  function rvSeed() {
    return rvAll().then(function (have) {
      var seen = {};
      have.forEach(function (c) { seen[c.id] = 1; });
      var deck = rvDeck().filter(function (c) { return !seen[c.id]; });
      return Promise.all(deck.map(function (c) {
        return rvPut({ id: c.id, organ: c.organ, organName: c.organName, q: c.q, opts: c.opts,
          ans: c.ans, ansText: c.ansText, due: 0, interval: 0, ease: 2.5, reps: 0, lapses: 0 });
      })).then(function () { return rvAll(); });
    });
  }
  var rvPick = null, rvShown = [];
  function rvDue(cards) { var now = Date.now(); return cards.filter(function (c) { return (c.due || 0) <= now; }); }
  function renderReview() {
    var body = $("dbody");
    if (!body) return;
    if (rvBusy) return;
    rvBusy = true;
    rvSeed().then(function (cards) {
      rvBusy = false;
      var due = rvDue(cards).sort(function (a, b) { return (a.due || 0) - (b.due || 0); });
      var answered = cards.filter(function (c) { return (c.reps || 0) > 0; }).length;
      var nextAt = cards.filter(function (c) { return (c.due || 0) > Date.now(); })
        .sort(function (a, b) { return a.due - b.due; })[0];
      var rv = (DATA && DATA.REVIEW) || {}, org = (DATA && DATA.ORGANS) || [];
      var undated = org.filter(function (o) { return !o.reviewed_on; }).length;
      var head = '<p class="dsel">' + (answered
        ? answered + " of " + cards.length + " questions answered at least once, " + due.length + " due now."
        : "Nothing has been answered yet. " + cards.length + " questions are waiting to start.") + "</p>";
      var h = head;
      if (due.length) {
        var c = due[0];
        h += '<div class="dlist"><div class="drow"><b>' + esc(c.q) + "</b><span class=\"sub\">" + esc(c.organName || "") + "</span></div></div>";
        /* v244: the same fix as the quiz: the card's answer is its text, and the order is drawn
           here, so the right option is not always the first one the bank happens to store */
        rvShown = shuffleIdx((c.opts || []).length).map(function (k) { return (c.opts || [])[k]; });
        h += '<div class="rvopts">' + rvShown.map(function (o, k) {
          return '<button type="button" data-rv-opt="' + k + '">' + esc(o) + "</button>";
        }).join("") + "</div>";
        h += '<p class="dnote" id="rvnote">' + (c.reps ? "Seen " + c.reps + " time" + (c.reps === 1 ? "" : "s") + "." : "First time.") + "</p>";
        if (rvPick !== null && rvPick !== undefined) {
          h += '<p class="dnote" id="rvsay">' + (rvPick.right ? "Right." : "Not this one: the answer is " + esc(c.ansText || (c.opts || [])[c.ans] || "") + ".") + "</p>";
        }
      } else {
        h += '<div class="dlist"><div class="drow"><b>Nothing is due right now</b><span class="sub">' +
          (nextAt ? "next at " + new Date(nextAt.due).toLocaleString() : "answer a question to start the schedule") + "</span></div></div>";
      }
      h += '<div class="dlist">' +
        '<div class="drow"><b>Questions in the deck</b><span class="sub">' + cards.length + "</span></div>" +
        '<div class="drow"><b>Answered at least once</b><span class="sub">' + answered + "</span></div>" +
        '<div class="drow"><b>Due now</b><span class="sub">' + due.length + "</span></div>" +
        '<div class="drow"><b>Content review status</b><span class="sub">' + esc(rv.status || "not stated") + "</span></div>" +
        '<div class="drow"><b>Organs with a review date</b><span class="sub">' + (org.length - undated) + " of " + org.length + "</span></div>" +
        "</div>" +
        '<p class="dnote">The schedule is stored on this device only, in IndexedDB. Nothing is sent anywhere.</p>';
      body.innerHTML = h;
      body.querySelectorAll("[data-rv-opt]").forEach(function (b) {
        b.onclick = function () {
          var k = +b.getAttribute("data-rv-opt"), card = due[0];
          var right = !!(rvShown[k] !== undefined && rvShown[k] === (card.ansText || (card.opts || [])[card.ans]));
          rvAnswer(due[0], right).then(function () { rvPick = null; renderReview(); });
        };
      });
      if (due.length && rvPick === null) rvPick = undefined;
    }).catch(function (e) {
      rvBusy = false;
      body.innerHTML = '<p class="dsel">The review schedule could not be opened on this device.</p>' +
        '<p class="dnote">' + esc(String(e && e.message || e)) + "</p>";
    });
  }
  function rvAnswer(card, right) {
    var now = Date.now();
    var c = { id: card.id, organ: card.organ, organName: card.organName, q: card.q, opts: card.opts, ans: card.ans,
      ease: card.ease || 2.5, interval: card.interval || 0, reps: card.reps || 0, lapses: card.lapses || 0 };
    if (right) {
      c.reps = (c.reps || 0) + 1;
      c.interval = c.reps === 1 ? 1 : (c.reps === 2 ? 3 : Math.round((c.interval || 1) * c.ease));
      c.ease = Math.min(3, (c.ease || 2.5) + 0.05);
    } else {
      c.lapses = (c.lapses || 0) + 1;
      c.reps = 0;
      c.interval = 0;
      c.ease = Math.max(1.3, (c.ease || 2.5) - 0.2);
    }
    c.due = now + (right ? c.interval * 86400000 : 600000);
    c.lastOk = right;
    rvPick = { right: right };
    return rvPut(c);
  }
  function openReview() {
    var a = api();
    if (!a) return;
    document.body.classList.add("tool");
    measureBar();
    var t = $("dtitle"); if (t) t.textContent = "Review due";
    var c = $("dclose"); if (c) c.onclick = close;
    renderReview();
    loadEx().then(renderReview);
    requestAnimationFrame(function () { if (a && a.reframe) a.reframe(); });
  }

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
      if (kind === "article") { openArticles(); artId = id || ""; renderArticles(); return true; }
      if (kind === "case") { openCases(); caseId = id || ""; renderCases(); return true; }
      if (kind === "topic") { openTopics(); topicId = id || ""; renderTopics(); return true; }
      return false;
    },
    /* v249: the region the model's own data gives the organ this part belongs to */
    regionOf: function (n) { var o = organOf(n); return (o && REG[o]) || ""; },
    meshesOfOrgan: function (o) { return (ORGAN_MESH[o] || []).slice(); },
    layers: { open: openLayers, close: close, render: renderLayers },
    imaging: { open: openImaging, close: close, render: renderImaging },
    lab: { open: openImagingLab, close: close, render: renderImagingLab, forPart: function (n) { return imgsFor(organOf(n)); },
      warm: function () { loadEx().then(function () { if (window.RadiEye3D && window.RadiEye3D.repaint) window.RadiEye3D.repaint(); }); } },
    ladders: { open: openLadders, close: close, render: renderLadders },
    cases: { open: openCases, close: close, render: renderCases },
    quiz: { open: openQuiz, close: close, render: renderQuiz },
    dicom: { open: openDicom, close: close, render: renderDicom },
    dissect: { open: openDissect, close: close, render: renderDissect },
    spotter: { open: openSpotter, close: close, render: renderSpotter },
    topics: { open: openTopics, close: close, render: renderTopics },
    articles: { open: openArticles, close: close, render: renderArticles },
    physio: { open: openMovement, close: close, render: renderMovement },
    progress: { open: openProgress, close: close, render: renderProgress },
    muscle: { open: openAtlas, close: close, render: renderAtlas },
    teeth: { open: openTeeth, close: close, render: renderTeeth },
    measure: { open: openMeasure, close: close, render: renderMeasure },
    review: { open: openReview, close: close, render: renderReview },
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
