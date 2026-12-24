/* v195: card order (content first, neighbours last) and one "More" for the side actions. Buttons are moved, not copied. */
(function () {
  var sc = document.querySelector("#organ .scroll"), nav = document.getElementById("o-nav"),
      media = document.getElementById("o-media"), tabs = document.getElementById("o-tabs");
  if (!sc || !media || !tabs) return;
  var ar = document.documentElement.lang === "ar";
  function after(ref, el) { if (el && ref && ref.nextSibling !== el) ref.parentNode.insertBefore(el, ref.nextSibling); }
  function arrange() {
    var nav = document.getElementById("o-nav"), out = document.getElementById("o-out"), imgs = document.getElementById("o-images"),
        lesson = document.getElementById("o-lesson"), check = sc.querySelector(".check"), note = sc.querySelector(":scope > .disclaim");
    after(document.getElementById("o-sum"), tabs); after(tabs, out); after(out, imgs);
    if (lesson) after(imgs, lesson);
    if (check && check.nextElementSibling !== media) sc.insertBefore(check, media);
    if (nav && note && nav.nextElementSibling !== note) sc.insertBefore(nav, note);
  }
  var obs = new MutationObserver(group);
  function group() {
    obs.disconnect();
    arrange();
    var row = media.querySelector(".chips"), copy = document.getElementById("o-copy-link");
    if (row && !media.querySelector("#o-more")) {
      var box = document.createElement("details"), sum = document.createElement("summary"), list = document.createElement("div");
      box.id = "o-more"; list.className = "chips"; sum.textContent = ar ? "المزيد" : "More";
      Array.prototype.slice.call(row.children).forEach(function (c) { if (c.id !== "o-show3d") list.appendChild(c); });
      if (copy) list.appendChild(copy);
      box.append(sum, list); media.appendChild(box);
    }
    obs.observe(sc, { childList: true, subtree: true });
  }
  group();
})();
