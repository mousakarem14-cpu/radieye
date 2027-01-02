/* Spotter: isolated tool controller. It uses the existing RadiEye3D viewer. */
(function (root) {
  "use strict";
  function create(deps) {
    var sp = { target: "", opts: [], pick: -1, right: 0, asked: 0 };
    function api() { return root.RadiEye3D || null; }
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
      var same = list.filter(function (p) { return p.name !== sp.target && p.sys === target.sys; });
      var other = list.filter(function (p) { return p.name !== sp.target && p.sys !== target.sys; });
      var pool = same.length >= 3 ? same : same.concat(other);
      pool = pool.sort(function () { return Math.random() - .5; }).slice(0, 3);
      sp.opts = [target].concat(pool).sort(function () { return Math.random() - .5; });
      sp.pick = -1;
      if (a.select) a.select(sp.target);
    }
    function render() {
      var body = deps.$("dbody"), a = api();
      if (!body || !a) return;
      if (!sp.target) spAsk(false);
      var answered = sp.pick >= 0;
      var target = spParts().filter(function (p) { return p.name === sp.target; })[0];
      var html = '<p class="dsel">' + (target ? "The lit structure on the model: <b>what is it?</b>" : "The model is still loading its parts.") + "</p>";
      if (answered) {
        html += '<div class="drow"><b>' + (sp.opts[sp.pick].name === sp.target ? "Right." : "Not quite. It is " + deps.esc(target ? target.label : sp.target) + ".") + "</b>" +
          '<span class="sub">Score ' + sp.right + " of " + sp.asked + "</span><button type=\"button\" id=\"spnext\">Next structure</button></div>";
      }
      html += '<div class="dlist">' + sp.opts.map(function (o, i) {
        var btn = "";
        if (!answered) btn = '<button type="button" data-sp="' + i + '">This one</button>';
        else if (o.name === sp.target) btn = '<button type="button" aria-pressed="true">Correct</button>';
        else if (i === sp.pick) btn = '<button type="button" aria-pressed="false">Your answer</button>';
        return '<div class="drow"><span class="sub">' + deps.esc(o.label) + "</span>" + btn + "</div>";
      }).join("") + "</div>";
      html += '<div class="drow"><b>Spot the part you have selected</b><span class="sub">Pick a part on the model, then ask about that one instead of a random structure.</span><button type="button" id="spmine">Ask about my selection</button></div>';
      html += '<p class="dnote">The lit structure is isolated on the one model, so what you name is what you see. Nothing here loads a second body.</p>';
      body.innerHTML = html;
      body.querySelectorAll("[data-sp]").forEach(function (b) {
        b.onclick = function () {
          if (sp.pick >= 0) return;
          sp.pick = +b.getAttribute("data-sp"); sp.asked++;
          if (sp.opts[sp.pick].name === sp.target) sp.right++;
          render();
        };
      });
      var nx = deps.$("spnext");
      if (nx) nx.onclick = function () { spAsk(false); render(); };
      var mine = deps.$("spmine");
      if (mine) mine.onclick = function () {
        var sel = a.selected();
        if (!sel) { render(); return; }
        sp.target = sel.name; spAsk(true); render();
      };
    }
    function open() {
      var a = api();
      if (!a) return;
      sp = { target: "", opts: [], pick: -1, right: 0, asked: 0 };
      document.body.classList.add("tool");
      deps.measureBar();
      if (!open.bound) { open.bound = true; root.addEventListener("resize", deps.measureBar); }
      var t = deps.$("dtitle"); if (t) t.textContent = "Spotter";
      var c = deps.$("dclose"); if (c) c.onclick = deps.close;
      render();
      root.requestAnimationFrame(function () { if (a.reframe) a.reframe(); });
    }
    return Object.freeze({ open: open, close: deps.close, render: render, snapshot: function () { return { asked: sp.asked, right: sp.right }; } });
  }
  root.RadiEyeSpotterModule = Object.freeze({ create: create });
})(window);
