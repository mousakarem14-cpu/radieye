/* v194: organ card. Three steps (read, compare, answer) that light up as the learner does them. */
(function () {
  var steps = document.querySelectorAll("#o-steps li"), name = document.getElementById("o-name");
  if (steps.length !== 3 || !name) return;
  if (document.documentElement.lang === "ar") {
    ["اقرأ", "قارن", "جاوب"].forEach(function (t, i) { steps[i].textContent = t; });
    document.getElementById("o-close").setAttribute("aria-label", "إغلاق");
  }
  function mark(i, on) { steps[i].classList.toggle("done", on); }
  function reset() { mark(0, true); mark(1, false); mark(2, false); }
  new MutationObserver(reset).observe(name, { childList: true, characterData: true, subtree: true });
  document.getElementById("o-tabs").addEventListener("click", function (e) { if (e.target.closest("button")) mark(1, true); });
  document.getElementById("o-opts").addEventListener("click", function (e) { if (e.target.closest("button")) mark(2, true); });
  reset();
})();
