/* RadiEye v273: the missing-structure record.

   When a row asks the model for something the model does not have - a case whose organ name
   matches no mesh, a bone with no parts - the site records it here instead of doing nothing.

   These are machine records, not messages from a person. They stay on the device they happened
   on: this file never sends anything anywhere. The screen below lists them, exports them as JSON,
   and can open one as a GitHub issue carrying the "missing-structure" label, so a machine record
   and a person's message are never mixed up in the tracker.

   Storage: localStorage "radieye.misses.v1", newest first, capped at 300 entries. */
(function () {
  "use strict";
  var KEY = "radieye.misses.v1", CAP = 300;
  var ISSUE = "https://github.com/mousakarem14-cpu/radieye/issues/new";
  var LABEL = "missing-structure";

  function read() {
    try {
      var v = JSON.parse(localStorage.getItem(KEY) || "[]");
      return Array.isArray(v) ? v : [];
    } catch (e) { return []; }
  }
  function write(list) {
    try { localStorage.setItem(KEY, JSON.stringify(list.slice(0, CAP))); } catch (e) {}
  }
  function cut(v, n) { return String(v == null ? "" : v).slice(0, n); }

  /* One entry per name and screen, with a count and the first and last time it happened. */
  function record(o) {
    if (!o || !o.name) return null;
    var name = cut(o.name, 120).trim();
    if (!name) return null;
    var screen = cut(o.screen, 60), state = cut(o.state, 160);
    var list = read(), hit = null, i;
    for (i = 0; i < list.length; i++) {
      if (list[i] && list[i].name === name && list[i].screen === screen) { hit = list[i]; break; }
    }
    var now = new Date().toISOString();
    if (hit) {
      hit.count = (hit.count || 1) + 1;
      hit.last = now;
      if (state) hit.state = state;
    } else {
      hit = { name: name, screen: screen, state: state, first: now, last: now, count: 1 };
      list.unshift(hit);
    }
    write(list);
    try { document.dispatchEvent(new CustomEvent("radieye:miss", { detail: { name: name } })); } catch (e) {}
    return hit;
  }

  function all() { return read(); }
  function groups() {
    return read().slice().sort(function (a, b) {
      return (b.count || 0) - (a.count || 0) || String(b.last || "").localeCompare(String(a.last || ""));
    });
  }
  function clear() { write([]); }
  function exportJson() {
    return JSON.stringify({ generated: new Date().toISOString(), kind: "machine-record", misses: all() }, null, 2);
  }

  /* A machine record opens with the machine label and says in its body what it is, so it can never
     be mistaken for something a person wrote. */
  function issueUrl(g) {
    var title = "Missing on the model: " + g.name;
    var body = "Machine record from the site. Not a message from a person, and no reply is needed.\n\n" +
      "Name: " + g.name + "\n" +
      "Screen: " + (g.screen || "unknown") + "\n" +
      "State: " + (g.state || "n/a") + "\n" +
      "Seen: " + (g.count || 1) + " time(s)\n" +
      "First: " + (g.first || "") + "\n" +
      "Last: " + (g.last || "");
    return ISSUE + "?labels=" + encodeURIComponent(LABEL) +
      "&title=" + encodeURIComponent(title) + "&body=" + encodeURIComponent(body);
  }

  function fmt(iso) {
    if (!iso) return "";
    try {
      var d = new Date(iso);
      return d.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" }) + " " +
        d.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" });
    } catch (e) { return iso; }
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  var panel = null;
  function close() {
    if (panel && panel.parentNode) panel.parentNode.removeChild(panel);
    panel = null;
  }
  function open() {
    close();
    var list = groups();
    var rows = list.length ? list.map(function (g, i) {
      return '<li class="ms-row"><div class="ms-t"><b>' + esc(g.name) + "</b>" +
        '<span class="ms-meta">' + esc(g.screen || "unknown screen") + " · " + (g.count || 1) +
        ((g.count || 1) === 1 ? " time" : " times") + " · last " + esc(fmt(g.last)) + "</span>" +
        (g.state ? '<span class="ms-state">' + esc(g.state) + "</span>" : "") + "</div>" +
        '<a class="ms-link" target="_blank" rel="noopener" href="' + esc(issueUrl(g)) + '">Open issue</a></li>';
    }).join("") : '<li class="ms-empty">Nothing recorded yet. A row that cannot find its structure on the model lands here.</li>';

    panel = document.createElement("div");
    panel.id = "ms-panel";
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-modal", "true");
    panel.setAttribute("aria-label", "Missing from the model");
    panel.innerHTML =
      '<div class="ms-box">' +
        '<div class="ms-head"><b>Missing from the model</b>' +
          '<button type="button" class="ms-x" id="ms-close" aria-label="Close">Close</button></div>' +
        '<p class="ms-note">These are records the site made by itself when a row asked for a structure the model does not have. ' +
          "They stay on this device: nothing is sent from here. Opening one as an issue uses the \"" + LABEL + "\" label, so it is never mixed up with a message from a person.</p>" +
        '<ul class="ms-list">' + rows + "</ul>" +
        '<div class="ms-acts">' +
          '<button type="button" id="ms-copy">Copy JSON</button>' +
          '<button type="button" id="ms-dl">Download JSON</button>' +
          '<button type="button" id="ms-clear">Clear the list</button>' +
          '<span id="ms-said" role="status"></span>' +
        "</div>" +
      "</div>";
    document.body.appendChild(panel);
    panel.addEventListener("click", function (e) { if (e.target === panel) close(); });
    panel.querySelector("#ms-close").addEventListener("click", close);
    var said = panel.querySelector("#ms-said");
    panel.querySelector("#ms-copy").addEventListener("click", function () {
      var text = exportJson();
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text);
          said.textContent = "Copied.";
        } else { said.textContent = "Copy is not available here; use Download."; }
      } catch (e) { said.textContent = "Copy failed; use Download."; }
    });
    panel.querySelector("#ms-dl").addEventListener("click", function () {
      try {
        var blob = new Blob([exportJson()], { type: "application/json" });
        var a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = "radieye-misses.json";
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
        said.textContent = "Downloaded.";
      } catch (e) { said.textContent = "Download failed."; }
    });
    panel.querySelector("#ms-clear").addEventListener("click", function () {
      if (!confirm("Clear the whole list of missing structures on this device?")) return;
      clear();
      open();
    });
  }

  function count() { return all().length; }

  window.RadiEyeMiss = {
    record: record, all: all, groups: groups, count: count,
    clear: clear, exportJson: exportJson, issueUrl: issueUrl, open: open, close: close
  };
})();
