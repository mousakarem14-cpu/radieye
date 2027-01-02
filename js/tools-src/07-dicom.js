  /* ---------- DICOM ---------------------------------------------------------
     One frame, read on the device, drawn in the panel while the model stays behind it.
     The reader is the one the local viewer already ships (js/dicom.js); this panel is not a
     second viewer, it is the same file opened where the student is already working. */
  var dic = null, dicName = "", dicWL = 0, dicWW = 0, dicInv = false, dicBound = false;
  var dicFrame = 0, dicFrameData = null;

  function dicMeta(d) {
    var rows = [["Modality", d.meta.modality], ["Study", d.meta.study], ["Series", d.meta.series],
      ["Size", d.cols + " x " + d.rows], ["Transfer syntax", d.meta.ts], ["Instance", d.instance || "-"]];
    if (d.frames > 1) rows.push(["Frames", (dicFrame + 1) + " of " + d.frames]);
    if (d.colour) rows.push(["Colour", d.meta.colour || "Colour"]);
    else rows.push(["Window", Math.round(dicWL) + " / " + Math.round(dicWW)]);
    rows.push(["File", dicName || "-"]);
    return rows;
  }

  function renderDicom() {
    var body = $("dbody"), a = api();
    if (!body) return;
    var sel = a && a.selected();
    var html = '<p class="dsel">' + (sel
      ? "Selected on the model: <b>" + esc(sel.label) + "</b>"
      : "Tap a part on the model if you want the anatomy behind this study.") + "</p>";
    html += '<div class="drow"><b>Open a DICOM file</b>' +
      '<span class="sub">Read on this device. Nothing is uploaded and no file leaves the browser.</span>' +
      '<input type="file" id="dcmfile" accept=".dcm,application/dicom,image/*" style="font-size:12px;color:var(--txt)"></div>';
    if (dic) {
      html += '<div class="drow"><div style="display:grid;place-items:center;background:#000;border-radius:12px;overflow:hidden;padding:6px"><canvas id="dcmcv" style="position:static;max-width:100%;max-height:30vh;width:auto;height:auto;display:block"></canvas></div>';
      if (dic.frames > 1) {
        html += '<label class="sub" style="display:flex;align-items:center;gap:8px">Frame <output id="dcmfrn">' + (dicFrame + 1) + '</output> of ' + dic.frames +
          '<input type="range" id="dcmfr" min="0" max="' + (dic.frames - 1) + '" value="' + dicFrame + '" style="flex:1"></label>';
      }
      if (!dic.colour) {
        html += '<label class="sub" style="display:flex;align-items:center;gap:8px">Window<input type="range" id="dcmww" min="1" max="' + Math.max(2, Math.round(dic.max - dic.min)) + '" value="' + Math.round(dicWW) + '" style="flex:1"></label>' +
          '<label class="sub" style="display:flex;align-items:center;gap:8px">Level<input type="range" id="dcmwl" min="' + Math.round(dic.min) + '" max="' + Math.round(dic.max) + '" value="' + Math.round(dicWL) + '" style="flex:1"></label>';
      }
      html += '<div class="kv">' + dicMeta(dic).map(function (r) { return "<i>" + esc(r[0]) + "</i><span>" + esc(r[1]) + "</span>"; }).join("") + "</div>" +
        (dic.colour ? "" : '<button type="button" id="dcminv" aria-pressed="' + (dicInv ? "true" : "false") + '">Invert grey</button>') + '</div>';
    }
    html += '<p class="dnote">The image is drawn where you are already working, at its own resolution. It is not registered to the model: a single file carries no position that ties it to the mesh, so the model shows the anatomy and the image shows the scan. Multi-frame files step with the frame slider; for MPR the full local viewer is still there and still works.</p>' +
      '<p class="dnote"><a href="./dicom-viewer.html" target="_blank" rel="noopener">Open the full local viewer</a></p>';
    body.innerHTML = html;
    body.scrollTop = 0; /* the file control and the selection stay in view, not the tail of the card */
    var f = $("dcmfile");
    if (f) f.onchange = function () {
      var file = f.files && f.files[0];
      if (!file) return;
      dicName = file.name;
      var rd = new FileReader();
      rd.onload = function () {
        var D = window.RadiEyeDicom;
        if (!D) { dic = null; renderDicom(); return; }
        D.parse(rd.result).then(function (d) {
          dic = d; dicWL = d.wl; dicWW = d.ww; dicInv = !!d.invertPhotometric;
          dicFrame = 0; dicFrameData = null;
          renderDicom();
        }).catch(function (e) {
          var b = $("dbody");
          if (b) b.insertAdjacentHTML("afterbegin", '<p class="dnote">That file could not be read: ' + esc(e && e.message) + "</p>");
        });
      };
      rd.readAsArrayBuffer(file);
    };
    if (dic) {
      var cv = $("dcmcv");
      if (cv && window.RadiEyeDicom) window.RadiEyeDicom.render(cv, dic, dicWL, dicWW, dicFrameData);
      var ww = $("dcmww"), wl = $("dcmwl"), iv = $("dcminv"), fr = $("dcmfr"), frn = $("dcmfrn");
      var redraw = function () { if (cv) window.RadiEyeDicom.render(cv, dic, dicWL, dicWW, dicFrameData); };
      if (ww) ww.oninput = function () { dicWW = Math.max(1, +ww.value || 1); redraw(); };
      if (wl) wl.oninput = function () { dicWL = +wl.value || 0; redraw(); };
      if (iv) iv.onclick = function () { dicInv = !dicInv; dic.invertPhotometric = dicInv; iv.setAttribute("aria-pressed", dicInv ? "true" : "false"); redraw(); };
      if (fr) fr.oninput = function () {
        dicFrame = Math.max(0, Math.min(dic.frames - 1, +fr.value || 0));
        if (frn) frn.textContent = String(dicFrame + 1);
        if (!dic.frame) return;
        dic.frame(dicFrame).then(function (f) { dicFrameData = f; redraw(); }).catch(function (e) {
          var b = $("dbody");
          if (b) b.insertAdjacentHTML("afterbegin", '<p class="dnote">That frame could not be drawn: ' + esc(e && e.message) + "</p>");
        });
      };
    }
  }

  function openDicom() {
    var a = api();
    if (!a) return;
    document.body.classList.add("tool");
    measureBar();
    if (!open.bound) { open.bound = true; addEventListener("resize", measureBar); }
    var t = $("dtitle");
    if (t) t.textContent = "DICOM viewer";
    var c = $("dclose");
    if (c) c.onclick = close;
    renderDicom();
    requestAnimationFrame(function () { if (a && a.reframe) a.reframe(); });
  }


