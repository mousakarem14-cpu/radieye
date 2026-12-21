// RadiEye DICOM Codec Adapter Loader
// Registers native browser JPEG Baseline (1.2.840.10008.1.2.4.50) decoding (zero external deps)
// and provides plug-in hooks for optional WASM decoders placed in vendor/dicom/.
(function () {
  const CODECS = window.RADIEYE_DICOM_CODECS || (window.RADIEYE_DICOM_CODECS = {});
  const STATUS = window.RADIEYE_DICOM_CODECS_STATUS || (window.RADIEYE_DICOM_CODECS_STATUS = {
    native: ["Uncompressed LE", "RLE Lossless"],
    adapters: []
  });

  // Native browser decoder for 8-bit JPEG Baseline (Process 1: 1.2.840.10008.1.2.4.50)
  // Uses createImageBitmap + OffscreenCanvas/canvas — 100% local in the browser.
  if (typeof createImageBitmap === "function" && typeof Blob === "function") {
    CODECS["1.2.840.10008.1.2.4.50"] = async function decodeJpegBaseline(frameBytes, info) {
      const blob = new Blob([frameBytes], { type: "image/jpeg" });
      const bmp = await createImageBitmap(blob);
      const w = info.cols || bmp.width;
      const h = info.rows || bmp.height;
      let ctx;
      if (typeof OffscreenCanvas === "function") {
        const oc = new OffscreenCanvas(w, h);
        ctx = oc.getContext("2d");
      } else {
        const c = document.createElement("canvas");
        c.width = w;
        c.height = h;
        ctx = c.getContext("2d");
      }
      ctx.drawImage(bmp, 0, 0, w, h);
      if (bmp.close) bmp.close();
      const rgba = ctx.getImageData(0, 0, w, h).data;
      const out = new Uint8Array(w * h);
      for (let i = 0; i < w * h; i++) out[i] = rgba[i * 4];
      return out;
    };
    STATUS.native.push("JPEG Baseline (8-bit)");
  }

  // Expose helper for external WASM decoders (JPEG Lossless, JPEG-LS, JPEG 2000)
  window.registerRadiEyeDicomCodec = function registerRadiEyeDicomCodec(tsUid, label, decoderFn) {
    if (!tsUid || typeof decoderFn !== "function") return;
    CODECS[tsUid] = decoderFn;
    if (!STATUS.adapters.includes(label)) STATUS.adapters.push(label);
    const badge = document.getElementById("codec-badge");
    if (badge) badge.textContent = [...STATUS.native, ...STATUS.adapters].join(" + ");
  };

  document.addEventListener("DOMContentLoaded", () => {
    const badge = document.getElementById("codec-badge");
    if (badge) badge.textContent = [...STATUS.native, ...STATUS.adapters].join(" + ");
  });
})();
