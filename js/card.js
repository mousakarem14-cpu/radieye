/* v363: the organ card, one file. The first half is v194's three steps (read, compare, answer)
   and it must run first: it binds the click listeners on #o-tabs and #o-opts, and the second half
   moves those elements into the card's order without replacing them, so the listeners survive the
   move. Splitting them again would put the tab-order rule back in the hands of load order. */
(function () {
  var steps = document.querySelectorAll("#o-steps li"), name = document.getElementById("o-name");
  if (steps.length !== 3 || !name) return;
  ;
  function mark(i, on) { steps[i].classList.toggle("done", on); }
  function reset() { mark(0, true); mark(1, false); mark(2, false); }
  new MutationObserver(reset).observe(name, { childList: true, characterData: true, subtree: true });
  document.getElementById("o-tabs").addEventListener("click", function (e) { if (e.target.closest("button")) mark(1, true); });
  document.getElementById("o-opts").addEventListener("click", function (e) { if (e.target.closest("button")) mark(2, true); });
  reset();
})();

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
      box.id = "o-more"; list.className = "chips"; sum.textContent = "More";
      Array.prototype.slice.call(row.children).forEach(function (c) { if (c.id !== "o-show3d") list.appendChild(c); });
      if (copy) list.appendChild(copy);
      box.append(sum, list); media.appendChild(box);
    }
    obs.observe(sc, { childList: true, subtree: true });
  }
  group();
})();
