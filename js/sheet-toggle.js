/* RadiEye v274: one toggle for every strip, sheet and menu.

   The behaviour the student asked for, in one place: the bar is the handle. A tap anywhere on the
   bar opens the panel, a tap on the bar again closes it, and choosing something inside the panel
   does not close it. The panel itself never carries a Close button for this.

   Markup: a handle element and a panel element. The handle gets aria-expanded; the panel gets
   data-open="1" or "0", and the stylesheet does the sliding. Any number of surfaces can attach;
   each keeps its own state. */
(function () {
  "use strict";

  function el(v) { return typeof v === "string" ? document.querySelector(v) : v; }

  function attach(opts) {
    opts = opts || {};
    var panel = el(opts.panel), handle = el(opts.handle);
    if (!panel || !handle) return null;
    var attr = opts.attr || "data-open";

    function isOpen() { return panel.getAttribute(attr) === "1"; }
    function set(open) {
      panel.setAttribute(attr, open ? "1" : "0");
      handle.setAttribute("aria-expanded", open ? "true" : "false");
      if (handle.setAttribute) handle.setAttribute("aria-label", (opts.label || "Choices") + (open ? ": open" : ": closed"));
      try { if (opts.onChange) opts.onChange(open); } catch (e) {}
    }

    /* the whole bar is the handle, so a tap anywhere on it flips the state */
    var handler = function (e) {
      /* the panel can live inside the handle in the DOM (a strip that slides out of its own bar),
         so a click that came from inside the panel must not reach the toggle */
      if (e.target && !e.target.isConnected) return;   /* the list was rebuilt by the click */
      if (e.target && panel.contains(e.target)) return;
      if (opts.ignore && e.target && e.target.closest && e.target.closest(opts.ignore)) return;
      e.preventDefault();
      set(!isOpen());
    };
    handle.addEventListener("click", handler);

    /* nothing inside the panel closes it: a chosen item only reports itself */
    panel.addEventListener("click", function (e) {
      if (e.target && e.target.closest && e.target.closest("[data-rt-close]")) set(false);
    });

    set(opts.initial === undefined ? false : !!opts.initial);
    return { set: set, open: function () { set(true); }, close: function () { set(false); }, isOpen: isOpen, toggle: function () { set(!isOpen()); } };
  }

  window.RadiEyeToggle = { attach: attach };
})();
