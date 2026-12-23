/* v175: modality ladders. One pathology, several modalities, in the order a student meets them.
   The data is content/ladders.json, generated from the verified manifest: every step carries its own
   modality, author, licence and licence_url, what it shows, what it cannot show, and what students
   wrongly expect from it. The credit line is on the card, not only in ATTRIBUTION.md. */
(function () {
  let DATA = null;
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  async function load() {
    if (DATA) return DATA;
    const r = await fetch("./content/ladders.json", { cache: "force-cache" });
    if (!r.ok) throw new Error("ladders.json " + r.status);
    DATA = await r.json();
    return DATA;
  }

  function stepHtml(s, i) {
    const img = s.file
      ? `<img src="./${esc(s.file)}" alt="${esc(s.modality_display || s.modality)}" loading="lazy" style="width:100%;height:auto;display:block;border-radius:12px;background:#000">`
      : (s.remote_src
        ? `<img src="${esc(s.remote_src)}" alt="${esc(s.modality_display || s.modality)}" loading="lazy" style="width:100%;height:auto;display:block;border-radius:12px;background:#000">`
        : `<div style="border:1px dashed var(--line);border-radius:12px;padding:16px;color:#8ea6b2;font-size:12.5px">Image not supplied yet</div>`);
    const lic = s.licence_url ? `<a href="${esc(s.licence_url)}" target="_blank" rel="noopener">${esc(s.licence)}</a>` : esc(s.licence || "");
    const chips = [];
    if (s.comparable) chips.push('<span class="chip" style="padding:2px 8px;font-size:11px">comparable case</span>');
    if (s.cropped) chips.push('<span class="chip" style="padding:2px 8px;font-size:11px">cropped from a multi-panel source</span>');
    return `<div style="margin:0 0 16px">
      <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:0 0 7px">
        <b style="font-size:13.5px">${i + 1}. ${esc(s.modality_display || s.modality)}</b>${chips.join("")}
      </div>
      ${img}
      <p class="small" style="margin:8px 0 0;line-height:1.5"><b>Shows:</b> ${esc(s.shows)}</p>
      <p class="small" style="margin:4px 0 0;line-height:1.5"><b>Cannot show:</b> ${esc(s.cannot_show)}</p>
      ${s.wrongly_expected ? `<p class="small" style="margin:4px 0 0;line-height:1.5"><b>Commonly expected wrongly:</b> ${esc(s.wrongly_expected)}</p>` : ""}
      ${s.note ? `<p class="small" style="margin:4px 0 0;line-height:1.5">${esc(s.note)}</p>` : ""}
      ${s.caveat ? `<p class="small" style="margin:4px 0 0;line-height:1.5">${esc(s.caveat)}</p>` : ""}
      <p class="small" style="margin:6px 0 0;color:#8ea6b2;font-size:11.5px">${esc(s.author || "")}${s.author ? " · " : ""}${lic}${s.source_url ? ` · <a href="${esc(s.source_url)}" target="_blank" rel="noopener">source</a>` : ""}</p>
    </div>`;
  }

  function ladderHtml(L, i) {
    const credit = L.credit_line ? `<p class="small" style="margin:8px 0 0;color:#8ea6b2;font-size:11.5px">${esc(L.credit_line)}</p>` : "";
    const links = [L.article ? `<a href="${esc(L.article)}" target="_blank" rel="noopener">Article</a>` : "", L.doi ? `<a href="${esc(L.doi)}" target="_blank" rel="noopener">DOI</a>` : ""].filter(Boolean).join(" · ");
    return `<div class="rise" style="--i:${i};border:1px solid var(--line);border-radius:16px;padding:14px;margin:0 0 16px;background:rgba(255,255,255,.02)">
      <p class="eyebrow" style="margin:0 0 4px">${esc(L.licence || "")}</p>
      <h3 style="margin:0 0 10px;font-size:15.5px;line-height:1.35">${esc(L.pathology)}</h3>
      ${L.steps.map(stepHtml).join("")}
      ${credit}
      ${links ? `<p class="small" style="margin:6px 0 0">${links}</p>` : ""}
    </div>`;
  }

  window.RadEyeLadders = {
    async render(host) {
      host.innerHTML = '<p class="small">Loading the ladders…</p>';
      try {
        const d = await load();
        host.innerHTML = d.ladders.map(ladderHtml).join("");
      } catch (e) {
        host.innerHTML = '<p class="small">The ladders could not be loaded: ' + esc(e && e.message) + "</p>";
      }
    },
  };
})();
