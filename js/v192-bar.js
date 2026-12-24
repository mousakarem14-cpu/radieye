/* v192: one bar on phones and tablets. View and More only show or hide the app's own rows. */
(function () {
  function build() {
    var dock = document.getElementById("vdock"), v = document.getElementById("viewer");
    if (!dock || !v || document.getElementById("bar-view")) return;
    var ar = document.documentElement.lang === "ar", btns = {};
    function set(name) {
      ["view", "more"].forEach(function (k) {
        v.classList.toggle("show-" + k, k === name);
        btns[k].setAttribute("aria-expanded", String(k === name));
      });
    }
    [["view", "◎", ar ? "العرض" : "View"], ["more", "⋯", ar ? "المزيد" : "More"]].forEach(function (d) {
      var b = btns[d[0]] = document.createElement("button");
      b.type = "button"; b.id = "bar-" + d[0]; b.setAttribute("aria-expanded", "false");
      b.innerHTML = '<span aria-hidden="true">' + d[1] + "</span>" + d[2];
      b.addEventListener("click", function () {
        var open = !v.classList.contains("show-" + d[0]);
        if (open && window.__setSheet) window.__setSheet(false);
        set(open ? d[0] : "");
      });
    });
    dock.prepend(btns.view); dock.append(btns.more);
    dock.addEventListener("click", function (e) { if (e.target.closest("[data-dock]")) set(""); });
    var all = document.createElement("button");
    all.type = "button"; all.className = "chip"; all.id = "bar-all"; all.textContent = ar ? "كل الأدوات" : "All tools";
    all.addEventListener("click", function () { var f = document.getElementById("cc-open"); if (f) f.click(); });
    v.querySelector(".vtabs").appendChild(all);
    v.addEventListener("pointerdown", function (e) { if (e.target.tagName === "CANVAS") set(""); });
    v.querySelector(".vtabs").addEventListener("click", function () { set(""); });
  }
  if (document.readyState === "complete") build(); else window.addEventListener("load", build);
})();
