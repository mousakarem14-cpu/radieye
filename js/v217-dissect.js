/* v217: dissection workspace. The model stays visible while it is being dissected. It owns no
   anatomy logic: layers go through the app's own chips and viewer, and the live #viewer-host and
   structure list are moved in while it is open and put back on close. */
(function () {
  const $ = (id) => document.getElementById(id);
  const AR = () => document.documentElement.lang.startsWith("ar") || !!(window.RADIEYE_CONFIG && window.RADIEYE_CONFIG.arabicUI);
  const T = (en, ar) => (AR() ? ar : en);
  const CAT_AR = { Skin: "الجلد", Muscles: "العضلات", Organs: "الأعضاء", Skeleton: "الهيكل العظمي", Vessels: "الأوعية", Nerves: "الأعصاب" };
  const ORDER = ["Skin", "Muscles", "Organs", "Vessels", "Nerves", "Skeleton"];
  const SYS = { Organs: "organs", Vessels: "vessels", Nerves: "nerves" };
  /* Depth steps, superficial to deep. Each lists what stays on. */
  const STEPS = [
    ["Surface", "السطح", ["Skin", "Muscles", "Organs", "Skeleton"]],
    ["Muscles", "العضلات", ["Muscles", "Organs", "Skeleton"]],
    ["Organs", "الأعضاء", ["Organs", "Vessels", "Skeleton"]],
    ["Skeleton", "الهيكل", ["Skeleton"]]
  ];
  let root = null, saved = null, opener = null, timer = 0, sig = "", ro = null, fitTimer = 0;
  const fit = () => { if (saved && window.RADIEYE_FIT_WHOLE && !window.viewer.isolation()) window.RADIEYE_FIT_WHOLE(); };
  const refit = () => { clearTimeout(fitTimer); fitTimer = setTimeout(fit, 450); };

  const chip = (cat) => document.querySelector('#layer-chips [data-cat="' + cat + '"]');
  const slider = (cat) => document.querySelector('input[data-op-cat="' + cat + '"]');
  const cats = () => ORDER.filter(chip);
  const isOn = (cat) => { const c = chip(cat); return !!c && !c.dataset.deferred && window.viewer.isVisible(cat); };
  /* The app's chip does the loading of a deferred layer, so press it rather than the viewer. */
  function setOn(cat, on) { const c = chip(cat); if (c && isOn(cat) !== on) c.click(); }
  function setOpacity(cat, pct) {
    const s = slider(cat);
    if (s) { s.value = pct; s.dispatchEvent(new Event("input", { bubbles: true })); }
    else window.viewer.setOpacity(cat, pct / 100);
    op[cat] = pct;
  }
  const op = {};
  const endIsolation = () => { const b = $("sc-clear"); if (b) b.click(); };

  function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function btn(text, cls, fn) { const b = el("button", cls, text); b.type = "button"; b.addEventListener("click", fn); return b; }

  function setStep(i) {
    endIsolation();
    cats().forEach((c) => { setOpacity(c, 100); setOn(c, STEPS[i][2].includes(c)); });
    sync(true); refit();
  }
  function currentStep() {
    return STEPS.findIndex((s) => cats().every((c) => isOn(c) === s[2].includes(c) || (c === "Vessels" && !isOn(c))) && cats().every((c) => !isOn(c) || (op[c] ?? 100) === 100));
  }
  function only(cat) { endIsolation(); setOn(cat, true); setOpacity(cat, 100); cats().forEach((c) => { if (c !== cat) setOn(c, false); }); sync(true); refit(); }

  function buildLayerRows(box) {
    box.textContent = "";
    cats().forEach((cat) => {
      const name = T(cat, CAT_AR[cat]);
      const row = el("div", "dx-row"); row.dataset.layer = cat;
      const tg = btn("", "dx-toggle", () => { endIsolation(); setOn(cat, !isOn(cat)); sync(true); refit(); });
      tg.append(el("i"), el("span", "", name), el("small"));
      const solo = btn(T("Only", "وحدها"), "dx-solo", () => only(cat));
      solo.setAttribute("aria-label", T("Show only ", "اعرض فقط ") + name);
      const r = el("input"); r.type = "range"; r.min = 10; r.max = 100; r.step = 5; r.value = op[cat] ?? 100;
      r.setAttribute("aria-label", T(name + " opacity", "شفافية " + name));
      r.addEventListener("input", () => { setOpacity(cat, +r.value); sync(); });
      /* v221: a slider that is switched off carries its reason beside it (the v226 rule). */
      const rowWhy = el("p", "dx-why"); rowWhy.hidden = true;
      row.append(tg, solo, r, el("output"), rowWhy);
      box.appendChild(row);
    });
  }

  function sync(force) {
    if (!root) return;
    const list = cats(), now = list.join();
    if (force || now !== sig) { if (now !== sig) { sig = now; buildLayerRows(root.querySelector(".dx-layers")); } }
    root.querySelectorAll(".dx-row").forEach((row) => {
      const cat = row.dataset.layer, on = isOn(cat), r = row.querySelector("input"), v = op[cat] ?? 100;
      row.classList.toggle("off", !on);
      row.querySelector(".dx-toggle").setAttribute("aria-pressed", String(on));
      const c = chip(cat);
      row.querySelector("small").textContent = c && c.dataset.deferred ? T("tap to load", "اضغط للتحميل") : "";
      r.disabled = !on; r.value = v;
      row.querySelector("output").textContent = on ? v + "%" : "—";
      const rowWhy = row.querySelector(".dx-why");
      rowWhy.hidden = on;
      rowWhy.textContent = on ? "" : T("Switch the layer on to set its opacity.", "شغّل الطبقة لضبط شفافيتها.");
    });
    const step = currentStep();
    root.querySelectorAll(".dx-step").forEach((b, i) => b.setAttribute("aria-pressed", String(i === step)));
    const shallower = root.querySelector(".dx-shallower"), deeper = root.querySelector(".dx-deeper");
    shallower.disabled = step === 0;
    deeper.disabled = step === STEPS.length - 1;
    /* v221: a depth button that is switched off says why, rather than sitting grey with no reason. */
    const navWhy = root.querySelector(".dx-nav-why");
    if (navWhy) {
      const why = step === 0 ? T("Nothing to put back: this is the surface, the first step.", "لا شيء لاسترجاعه: هذا هو السطح، الخطوة الأولى.")
        : step === STEPS.length - 1 ? T("Nothing to peel: the skeleton is the deepest step.", "لا شيء لنزعه: الهيكل العظمي هو أعمق خطوة.")
        : "";
      navWhy.textContent = why;
      navWhy.hidden = !why;
    }
    const names = list.filter(isOn).map((c) => T(c, CAT_AR[c]));
    const iso = window.viewer.isolation();
    const status = root.querySelector(".dx-now");
    const text = iso ? T("Isolated: ", "معزول: ") + (($("sc-en") || {}).textContent || iso[0])
      : names.length ? T("Showing: ", "الظاهر: ") + names.join(T(", ", "، ")) : T("All layers are hidden", "كل الطبقات مخفية");
    if (status.textContent !== text) status.textContent = text;
    root.querySelector(".dx-showall").hidden = !iso;
  }

  function peel(d) {
    const i = currentStep();
    setStep(i < 0 ? (d > 0 ? 1 : 0) : Math.max(0, Math.min(STEPS.length - 1, i + d)));
  }

  function selectTab(k) {
    root.querySelectorAll("[role=tab]").forEach((t) => { const on = t.dataset.k === k; t.setAttribute("aria-selected", String(on)); t.tabIndex = on ? 0 : -1; });
    root.querySelectorAll("[role=tabpanel]").forEach((p) => { p.hidden = p.dataset.k !== k; });
  }

  function build() {
    root = el("div"); root.id = "dx"; root.dir = AR() ? "rtl" : "ltr";
    root.setAttribute("role", "dialog"); root.setAttribute("aria-modal", "true");
    root.setAttribute("aria-label", T("Dissection", "التشريح الطبقي"));
    const head = el("header");
    const titles = el("div", "dx-titles");
    const now = el("span", "dx-now"); now.setAttribute("aria-live", "polite");
    titles.append(el("h2", "", T("Dissection", "التشريح الطبقي")), now);
    head.append(titles, btn(T("Reset", "إعادة"), "dx-btn", () => { setStep(0); window.viewer.reset(); refit(); }), btn(T("Done", "تم"), "dx-btn dx-done", close));

    const stage = el("div", "dx-stage");
    const views = el("div", "dx-views");
    [["Front", "أمام", () => window.viewer.setView(0)], ["Side", "جانب", () => window.viewer.setView(-1.5708)],
      ["Back", "خلف", () => window.viewer.setView(3.1416)], ["+", "+", () => window.viewer.zoom(0.8), "Zoom in", "تكبير"],
      ["−", "−", () => window.viewer.zoom(1.25), "Zoom out", "تصغير"]].forEach(([en, ar, fn, la, laAr]) => {
      const b = btn(T(en, ar), "", fn); if (la) b.setAttribute("aria-label", T(la, laAr)); views.appendChild(b);
    });
    const showAll = btn(T("Show all", "إظهار الكل"), "dx-showall", () => { endIsolation(); window.viewer.clearSelect(); sync(true); refit(); });
    stage.append(views, showAll);

    const panel = el("div", "dx-panel");
    const depth = el("section", "dx-depth");
    const steps = el("div", "dx-steps");
    STEPS.forEach((s, i) => { const b = btn("", "dx-step", () => setStep(i)); b.append(el("b", "", String(i + 1)), el("span", "", T(s[0], s[1]))); steps.appendChild(b); });
    const nav = el("div", "dx-nav");
    nav.append(btn(T("Put back a layer", "أرجع طبقة"), "dx-btn dx-shallower", () => peel(-1)), btn(T("Peel deeper", "انزع طبقة"), "dx-btn dx-deeper", () => peel(1)));
    const navWhy = el("p", "dx-why dx-nav-why"); navWhy.hidden = true;
    depth.append(el("h3", "", T("Depth", "العمق")), steps, nav, navWhy);

    const tabs = el("div", "dx-tabs"); tabs.setAttribute("role", "tablist");
    const body = el("div", "dx-body");
    [["layers", "Layers & opacity", "الطبقات والشفافية"], ["struct", "Find a structure", "ابحث عن تركيب"]].forEach(([k, en, ar]) => {
      const t = btn(T(en, ar), "", () => selectTab(k)); t.dataset.k = k; t.setAttribute("role", "tab"); t.id = "dx-tab-" + k; t.setAttribute("aria-controls", "dx-pane-" + k);
      t.addEventListener("keydown", (e) => { if (e.key === "ArrowLeft" || e.key === "ArrowRight") { const o = k === "layers" ? "struct" : "layers"; selectTab(o); $("dx-tab-" + o).focus(); e.stopPropagation(); } });
      tabs.appendChild(t);
      const p = el("div", "dx-" + k); p.id = "dx-pane-" + k; p.dataset.k = k; p.setAttribute("role", "tabpanel"); p.setAttribute("aria-labelledby", t.id);
      body.appendChild(p);
    });
    panel.append(depth, tabs, body);
    const main = el("div", "dx-main"); main.append(stage, panel);
    root.append(head, main);
    root.addEventListener("keydown", (e) => {
      if (e.key === "Escape") { close(); }
      else if (e.key === "Tab") {
        const f = [...root.querySelectorAll("button, input, summary")].filter((x) => !x.disabled && x.tabIndex >= 0 && x.offsetParent);
        const a = f[0], z = f[f.length - 1];
        if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
        else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
      }
      e.stopPropagation();
    });
  }

  /* Move a live node and remember where it came from. */
  function borrow(node, into) {
    if (!node) return;
    const mark = document.createComment("dx"); node.before(mark); into.appendChild(node);
    saved.moved.push([node, mark]);
  }
  function unclip() {
    const h = $("viewer-host"), cv = h && h.querySelector("canvas");
    if (h) h.style.clipPath = "";
    if (cv) { cv.style.transform = ""; cv.style.transformOrigin = ""; }
  }

  function open() {
    if (saved || !window.viewer || !$("viewer-host") || !chip("Skin")) return false;
    opener = document.activeElement;
    if (window.RADIEYE_HERO_RELEASE) window.RADIEYE_HERO_RELEASE();
    build(); sig = "";
    saved = { moved: [], on: {}, blend: null };
    cats().forEach((c) => { saved.on[c] = isOn(c); });
    document.body.classList.add("dx");
    document.body.appendChild(root);
    borrow($("viewer-host"), root.querySelector(".dx-stage"));
    borrow($("struct-block"), root.querySelector(".dx-struct"));
    unclip();
    const blend = $("blend-r");
    if (blend && !blend.disabled) { saved.blend = blend.value; blend.value = 0; blend.dispatchEvent(new Event("input", { bubbles: true })); }
    cats().forEach((c) => setOpacity(c, 100));
    window.viewer.setProjection({ frame: null });
    window.viewer.reset();
    selectTab("layers"); sync(true);
    ro = new ResizeObserver(refit); ro.observe(root.querySelector(".dx-stage"));
    timer = setInterval(() => { sync(); if (window.RADIEYE_FIT_STALE && window.RADIEYE_FIT_STALE()) fit(); }, 500);
    root.querySelector(".dx-done").focus();
    return true;
  }

  function close() {
    if (!saved) return;
    clearInterval(timer); clearTimeout(fitTimer); if (ro) ro.disconnect();
    endIsolation(); window.viewer.clearSelect();
    cats().forEach((c) => { setOpacity(c, 100); setOn(c, !!saved.on[c]); });
    saved.moved.reverse().forEach(([node, mark]) => mark.replaceWith(node));
    const blend = $("blend-r");
    if (blend && saved.blend !== null) { blend.value = saved.blend; blend.dispatchEvent(new Event("input", { bubbles: true })); }
    root.remove(); root = null; saved = null;
    document.body.classList.remove("dx");
    window.viewer.reset();
    if (window.RADIEYE_HERO_REFIT) window.RADIEYE_HERO_REFIT();
    if (opener && opener.isConnected) opener.focus();
  }
  /* "Open sheet" on a selected structure leaves for the organ card. */
  document.addEventListener("click", (e) => { if (saved && e.target.closest && e.target.closest("#sel-open")) close(); }, true);
  window.RADIEYE_DISSECT = { open, close };
})();
