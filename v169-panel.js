/* v169: control centre. It owns no features: every tile presses the app's own button. */
(function () {
  const AR = !!(window.RADIEYE_CONFIG && window.RADIEYE_CONFIG.arabicUI);
  const T = (en, ar) => (AR ? ar : en);
  const GROUPS = [
    [T("View", "العرض"), "[data-view], [data-orient], #v-reset, #v-quality", true, "view زاوية منظر"],
    [T("Layers", "الطبقات"), "#layer-chips button", true, "layer طبقة طبقات"],
    [T("Poses", "الأوضاع"), "[data-preset]", false, "pose وضع حركة"],
    [T("Sections", "الأقسام"), ".vtabs [data-tab], #dock-positions, #v-dicom-dock", false, "أشعة تصوير قسم"],
    [T("Study", "المذاكرة"), "#v-learning-lab, #v-spotter-btn, #sr-review, #q-search-btn, #q-prog-btn", false, "مذاكرة كويز مراجعة تقدم"]
  ];
  const KEY = "radieye-pins";
  let pins = [];
  try { const p = JSON.parse(localStorage.getItem(KEY)); if (Array.isArray(p)) pins = p; } catch (e) {}
  const css = document.createElement("style");
  css.textContent = `
#cc-open{position:absolute;left:10px;top:50%;z-index:6;min-width:48px;min-height:48px;border-radius:16px;border:1px solid var(--line);background:var(--glass);color:var(--acc2);font-size:22px;backdrop-filter:blur(10px)}
#cc{width:min(560px,100%);max-width:100%;max-height:78dvh;margin:auto auto 0;padding:0 14px calc(14px + env(safe-area-inset-bottom,0px));border:1px solid var(--line);border-radius:22px 22px 0 0;background:var(--bg2);color:var(--txt);overflow:auto}
#cc::backdrop{background:rgba(0,0,0,.35)}
#cc header{position:sticky;top:0;display:flex;gap:8px;padding:12px 0;background:var(--bg2);z-index:1}
#cc input{flex:1;min-width:0;font-size:16px;padding:12px;border-radius:12px;border:1px solid var(--line);background:var(--bg);color:var(--txt)}
#cc h4{margin:12px 2px 6px;color:var(--mut);font-size:13px}
#cc .g{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:8px}
#cc .t{display:flex;border:1px solid var(--line);border-radius:14px;overflow:hidden}
#cc button{background:transparent;color:inherit;border:0;min-height:48px;padding:8px 10px;font:inherit;cursor:pointer}
#cc .a{flex:1;text-align:start}
#cc .t.on{background:var(--acc);color:var(--bg)}
#cc .t.on .s{color:var(--bg)}
#cc .a:disabled{opacity:.4}
#cc .s{min-width:40px;color:var(--mut)}
#cc .s[aria-pressed="true"]{color:var(--warn)}`;
  document.head.appendChild(css);
  const dlg = document.createElement("dialog");
  dlg.id = "cc"; dlg.setAttribute("aria-label", T("Control centre", "مركز التحكم")); dlg.dir = AR ? "rtl" : "ltr";
  dlg.innerHTML = `<header><input type="search" placeholder="${T("Search controls…", "دوّر على أي أداة…")}" aria-label="${T("Search controls", "بحث")}"><button type="button">✕</button></header><div></div>`;
  document.body.appendChild(dlg);
  const q = dlg.querySelector("input"), list = dlg.lastElementChild;
  dlg.querySelector("header button").onclick = () => dlg.close();
  dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
  q.oninput = () => render();
  function actions() {
    const out = [];
    GROUPS.forEach(([group, sel, stay, words]) => document.querySelectorAll(sel).forEach((el) => {
      const label = el.textContent.trim();
      if (label && !el.hidden) out.push({ id: el.id || group + ":" + (el.dataset.view || el.dataset.orient || el.dataset.preset || el.dataset.tab || label.replace(/ \(.*\)$/, "")), label, el, group, stay, words });
    }));
    return out;
  }
  function tile(a) {
    const row = document.createElement("div"); row.className = "t";
    const b = document.createElement("button"); b.type = "button"; b.className = "a"; b.textContent = a.label; b.disabled = a.el.disabled;
    const on = a.el.getAttribute("aria-pressed"); if (on !== null) b.setAttribute("aria-pressed", on);
    row.classList.toggle("on", on === "true");
    b.onclick = () => { if (!a.stay) dlg.close(); a.el.click(); if (a.stay) setTimeout(render, 60); };
    const s = document.createElement("button"); s.type = "button"; s.className = "s"; s.textContent = "★";
    s.setAttribute("aria-label", T("Pin ", "ثبّت ") + a.label); s.setAttribute("aria-pressed", String(pins.includes(a.id)));
    s.onclick = () => {
      pins = pins.includes(a.id) ? pins.filter((x) => x !== a.id) : pins.concat(a.id);
      try { localStorage.setItem(KEY, JSON.stringify(pins)); } catch (e) {}
      render();
    };
    row.append(b, s); return row;
  }
  function section(title, items) {
    if (!items.length) return;
    const h = document.createElement("h4"); h.textContent = title;
    const g = document.createElement("div"); g.className = "g"; items.forEach((a) => g.appendChild(tile(a)));
    list.append(h, g);
  }
  function render() {
    const top = dlg.scrollTop, all = actions(), term = q.value.trim().toLowerCase();
    list.textContent = "";
    if (term) section(T("Results", "النتائج"), all.filter((a) => (a.label + " " + a.group + " " + a.words).toLowerCase().includes(term)));
    else {
      section(T("Pinned", "المثبّت"), all.filter((a) => pins.includes(a.id)));
      GROUPS.forEach(([g]) => section(g, all.filter((a) => a.group === g)));
    }
    if (!list.firstChild) list.textContent = T("Nothing matches.", "مفيش نتيجة.");
    dlg.scrollTop = top;
  }
  function open() { if (dlg.open) return; q.value = ""; render(); dlg.showModal(); dlg.scrollTop = 0; }
  const host = document.getElementById("viewer-host");
  if (!host) return;
  const fab = document.createElement("button");
  fab.type = "button"; fab.id = "cc-open"; fab.textContent = "⌘"; fab.setAttribute("aria-label", T("Control centre", "مركز التحكم"));
  fab.addEventListener("pointerdown", (e) => e.stopPropagation());
  fab.onclick = open;
  host.appendChild(fab);
  document.addEventListener("keydown", (e) => {
    if (e.key.toLowerCase() !== "k" || e.altKey || !host.offsetParent) return;
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) && !(e.ctrlKey || e.metaKey)) return;
    e.preventDefault(); open();
  });
})();
