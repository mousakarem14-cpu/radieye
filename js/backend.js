/* RadiEye report endpoint, client side.
   Nothing in this file (or anywhere else the browser downloads) names the inbox the
   reports go to: the address and the mail key live in the server-side function, and
   this only knows its URL and the project's public key.

   Configure it in js/backend-config.js. While that file is empty the site behaves
   exactly as before: the chat offers the GitHub issue and copy routes and nothing
   is sent anywhere. */
(function () {
  "use strict";

  var CFG = window.RADIEYE_BACKEND || {};
  var URL_ = String(CFG.url || "");
  var KEY = String(CFG.key || "");
  var TIMEOUT = 12000;

  function ready() {
    return !!(URL_ && KEY);
  }

  /* Resolves { ok: true } or { ok: false, error }. Never throws, so the chat can
     always show the person what happened and keep the copy route. */
  function submit(payload) {
    if (!ready()) return Promise.resolve({ ok: false, error: "not_configured" });
    var ctrl = typeof AbortController === "function" ? new AbortController() : null;
    var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, TIMEOUT) : null;
    var body;
    try {
      body = JSON.stringify(payload || {});
    } catch (e) {
      return Promise.resolve({ ok: false, error: "bad_payload" });
    }
    return fetch(URL_, {
      method: "POST",
      mode: "cors",
      headers: { "content-type": "application/json", authorization: "Bearer " + KEY, apikey: KEY },
      body: body,
      signal: ctrl ? ctrl.signal : undefined
    })
      .then(function (res) {
        if (timer) clearTimeout(timer);
        if (res.ok) return { ok: true };
        return res
          .json()
          .catch(function () { return {}; })
          .then(function (j) {
            return { ok: false, error: (j && j.error) || "http_" + res.status, status: res.status };
          });
      })
      .catch(function (err) {
        if (timer) clearTimeout(timer);
        return { ok: false, error: (err && err.name) === "AbortError" ? "timeout" : "network" };
      });
  }

  window.RadiEyeBackend = { ready: ready, submit: submit };
})();
