/* RadiEye v242: DICOM on the one model.
   The reader is lifted from the local viewer (dicom-viewer.html), so the same files that open
   there open here: uncompressed implicit/explicit VR little endian, RLE lossless and JPEG
   baseline through the browser's own decoder. v242 adds the three things the first version
   got wrong: colour images (RGB and YBR, not a grey reading of interleaved bytes), multi-frame
   files (every frame, not only the first), and plain-language messages instead of the
   developer note the codec adapter used to print. Nothing is uploaded; the file never leaves
   the device. This file is a reader and a renderer, not a second viewer: the tool panel draws
   one frame at a time and the model stays the place the student works. */
(function () {
  "use strict";
      const LONG_VRS = new Set(["OB", "OD", "OF", "OL", "OV", "OW", "SQ", "UC", "UN", "UR", "UT"]);
      const COMPRESSED_TS = {
        "1.2.840.10008.1.2.4.50": "JPEG Baseline (Process 1)",
        "1.2.840.10008.1.2.4.51": "JPEG Extended (Process 2 & 4)",
        "1.2.840.10008.1.2.4.57": "JPEG Lossless (Process 14)",
        "1.2.840.10008.1.2.4.70": "JPEG Lossless SV1",
        "1.2.840.10008.1.2.4.80": "JPEG-LS Lossless",
        "1.2.840.10008.1.2.4.81": "JPEG-LS Near-Lossless",
        "1.2.840.10008.1.2.4.90": "JPEG 2000 Lossless",
        "1.2.840.10008.1.2.4.91": "JPEG 2000",
        "1.2.840.10008.1.2.5": "RLE Lossless"
      };
      /* What a student sees when a file uses a compression this reader cannot undo. No UIDs,
         no function names: the person reading a scan is not the person who can register a codec. */
      const FRIENDLY_CODEC = {
        "1.2.840.10008.1.2.4.51": "JPEG (extended)",
        "1.2.840.10008.1.2.4.57": "JPEG (lossless)",
        "1.2.840.10008.1.2.4.70": "JPEG (lossless)",
        "1.2.840.10008.1.2.4.80": "JPEG-LS",
        "1.2.840.10008.1.2.4.81": "JPEG-LS",
        "1.2.840.10008.1.2.4.90": "JPEG 2000",
        "1.2.840.10008.1.2.4.91": "JPEG 2000"
      };
      const TAG_IMPLICIT_VR = {
        "0008,0016":"UI","0008,0018":"UI","0008,0020":"DA","0008,0060":"CS","0008,1030":"LO","0008,103e":"LO",
        "0010,0010":"PN","0010,0020":"LO","0010,0030":"DA","0010,0040":"CS",
        "0018,0050":"DS","0020,0013":"IS","0020,0032":"DS","0020,0037":"DS","0020,1041":"DS",
        "0028,0002":"US","0028,0004":"CS","0028,0006":"US","0028,0008":"IS","0028,0010":"US","0028,0011":"US",
        "0028,0030":"DS","0028,0100":"US","0028,0101":"US","0028,0103":"US","0028,1050":"DS","0028,1051":"DS",
        "0028,1052":"DS","0028,1053":"DS","7fe0,0010":"OW"
      };
      const dec = new TextDecoder("utf-8", { fatal: false });
      const readStr = (bytes, off, len) => dec.decode(bytes.subarray(off, off + len)).replace(/\0+$/g, "").trim();
      const escHtml = (x) => String(x == null ? "" : x).replace(/[<>&"']/g, (c) => ({ "<":"&lt;", ">":"&gt;", "&":"&amp;", '"':"&quot;", "'":"&#39;" }[c]));

      // Codec adapter registry: drop WASM/JS decoders into window.RADIEYE_DICOM_CODECS[tsUid] = (frameBytes, info) => {vals|rgb}
      const CODECS = window.RADIEYE_DICOM_CODECS || (window.RADIEYE_DICOM_CODECS = {});

      function unsupportedMessage(tsUid) {
        const name = FRIENDLY_CODEC[tsUid] || COMPRESSED_TS[tsUid] || "compressed";
        return "This image is stored as " + name + " compressed data, which this viewer cannot open. "
          + "Re-export it as uncompressed DICOM or as JPEG, then open it again.";
      }

      function decodePackBits(src, outLen) {
        const out = new Uint8Array(outLen);
        let si = 0, oi = 0;
        while (si < src.length && oi < outLen) {
          let n = src[si++];
          if (n > 127) n -= 256;
          if (n >= 0 && n <= 127) {
            const count = n + 1;
            for (let k = 0; k < count && si < src.length && oi < outLen; k++) out[oi++] = src[si++];
          } else if (n >= -127 && n <= -1) {
            const count = -n + 1;
            const val = src[si++];
            for (let k = 0; k < count && oi < outLen; k++) out[oi++] = val;
          }
          // n === -128 is a no-op in PackBits
        }
        return out;
      }

      // Built-in pure-JS decoder for DICOM RLE Lossless (1.2.840.10008.1.2.5).
      // DICOM stores RLE as one segment per byte plane, most significant byte first, and one
      // group of segments per sample, so colour comes back as three planes.
      CODECS["1.2.840.10008.1.2.5"] = function decodeRLE(frameBytes, info) {
        const dv = new DataView(frameBytes.buffer, frameBytes.byteOffset, frameBytes.byteLength);
        if (frameBytes.byteLength < 64) throw new Error("This RLE file is damaged: its header is too short.");
        const samples = Math.max(1, info.samples || 1);
        const bytesPerSample = info.bits === 16 ? 2 : 1;
        const count = info.rows * info.cols;
        const numSegments = dv.getUint32(0, true);
        if (numSegments < samples * bytesPerSample) throw new Error("This RLE file is damaged: it has fewer segments than image planes.");
        const offsets = [];
        for (let i = 0; i < Math.min(numSegments, 15); i++) offsets.push(dv.getUint32(4 + i * 4, true));
        offsets.push(frameBytes.byteLength);
        const planes = [];
        for (let s = 0; s < samples * bytesPerSample; s++) {
          const start = offsets[s];
          const end = offsets[s + 1] || frameBytes.byteLength;
          planes.push(decodePackBits(frameBytes.subarray(start, end), count));
        }
        if (samples >= 3 && bytesPerSample === 1) {
          const rgb = new Uint8ClampedArray(count * 3);
          for (let i = 0; i < count; i++) {
            rgb[i * 3] = planes[0][i];
            rgb[i * 3 + 1] = planes[1][i];
            rgb[i * 3 + 2] = planes[2][i];
          }
          return { rgb: rgb };
        }
        const rawBuf = new ArrayBuffer(count * bytesPerSample);
        const rawBytes = new Uint8Array(rawBuf);
        if (bytesPerSample === 2) {
          // DICOM RLE stores MSB in the first plane, LSB in the second; convert to little-endian
          for (let i = 0; i < count; i++) {
            rawBytes[i * 2] = planes[1][i];
            rawBytes[i * 2 + 1] = planes[0][i];
          }
          return { vals: info.signed ? new Int16Array(rawBuf) : new Uint16Array(rawBuf) };
        }
        rawBytes.set(planes[0]);
        return { vals: info.signed ? new Int8Array(rawBuf) : rawBytes };
      };

      /* JPEG baseline: the browser already carries a JPEG decoder, so hand it the frame as an
         image and read the pixels back. This is the transfer syntax most exported files use. */
      if (typeof createImageBitmap === "function" && !CODECS["1.2.840.10008.1.2.4.50"]) {
        CODECS["1.2.840.10008.1.2.4.50"] = async function decodeJpegBaseline(frameBytes) {
          const blob = new Blob([frameBytes], { type: "image/jpeg" });
          const bmp = await createImageBitmap(blob);
          const c = document.createElement("canvas");
          c.width = bmp.width; c.height = bmp.height;
          const cx = c.getContext("2d", { willReadFrequently: true });
          cx.drawImage(bmp, 0, 0);
          const src = cx.getImageData(0, 0, c.width, c.height).data;
          const rgb = new Uint8ClampedArray(c.width * c.height * 3);
          for (let i = 0, j = 0; i < rgb.length; i += 3, j += 4) {
            rgb[i] = src[j]; rgb[i + 1] = src[j + 1]; rgb[i + 2] = src[j + 2];
          }
          if (typeof bmp.close === "function") bmp.close();
          return { rgb: rgb, rows: c.height, cols: c.width };
        };
      }

      function extractEncapsulatedFrames(bytes, dv, startOff) {
        const frames = [];
        let off = startOff;
        let firstItem = true;
        while (off + 8 <= bytes.length) {
          const sg = dv.getUint16(off, true);
          const se = dv.getUint16(off + 2, true);
          const ilen = dv.getUint32(off + 4, true);
          off += 8;
          if (sg === 0xfffe && se === 0xe0dd) break; // Sequence delimitation
          if (sg === 0xfffe && se === 0xe000) {
            if (off + ilen > bytes.length) break;
            if (!firstItem && ilen > 0) frames.push(bytes.subarray(off, off + ilen));
            firstItem = false;
            off += ilen;
          } else {
            break;
          }
        }
        return frames;
      }

      /* Colour maths for uncompressed colour files: DICOM stores YBR far more often than RGB,
         and YBR read as if it were RGB is exactly the noise the first version showed. */
      function ybrToRgb(y, cb, cr, out, j) {
        const Y = y, Cb = cb - 128, Cr = cr - 128;
        out[j] = Y + 1.402 * Cr;
        out[j + 1] = Y - 0.344136 * Cb - 0.714136 * Cr;
        out[j + 2] = Y + 1.772 * Cb;
      }

      async function parseDicom(buffer) {
        const bytes = new Uint8Array(buffer);
        const dv = new DataView(buffer);
        if (bytes.length < 132 || readStr(bytes, 128, 4) !== "DICM") {
          throw new Error("This file is not a DICOM file: it has no DICOM header.");
        }
        let off = 132;
        const tags = {};
        let explicit = true;
        let tsUid = "1.2.840.10008.1.2.1";
        let pixelOff = -1, pixelLen = 0, encapsulatedFrames = null;

        while (off + 8 <= bytes.length) {
          const group = dv.getUint16(off, true);
          const elem = dv.getUint16(off + 2, true);
          const key = group.toString(16).padStart(4, "0") + "," + elem.toString(16).padStart(4, "0");
          off += 4;
          const useExplicit = (group === 0x0002) ? true : explicit;
          let vr = "", len = 0;
          if (useExplicit) {
            vr = String.fromCharCode(bytes[off], bytes[off + 1]);
            off += 2;
            if (LONG_VRS.has(vr)) {
              off += 2; // reserved
              len = dv.getUint32(off, true);
              off += 4;
            } else {
              len = dv.getUint16(off, true);
              off += 2;
            }
          } else {
            vr = TAG_IMPLICIT_VR[key] || "UN";
            len = dv.getUint32(off, true);
            off += 4;
          }
          if (len === 0xffffffff) {
            if (key === "7fe0,0010") {
              const codecName = COMPRESSED_TS[tsUid] || tsUid;
              if (!CODECS[tsUid]) throw new Error(unsupportedMessage(tsUid));
              encapsulatedFrames = extractEncapsulatedFrames(bytes, dv, off);
              if (!encapsulatedFrames.length) throw new Error("This file says it holds " + codecName + " image data but none was found in it.");
              break;
            }
            // Skip undefined-length sequence safely until sequence delimitation item (fffe,e0dd)
            while (off + 8 <= bytes.length) {
              const sg = dv.getUint16(off, true), se = dv.getUint16(off + 2, true);
              if (sg === 0xfffe && se === 0xe0dd) { off += 8; break; }
              off += 2;
            }
            continue;
          }
          if (off + len > bytes.length) break;
          if (key === "7fe0,0010") { pixelOff = off; pixelLen = len; break; }
          if (vr === "US" && len >= 2) tags[key] = dv.getUint16(off, true);
          else if (vr === "SS" && len >= 2) tags[key] = dv.getInt16(off, true);
          else if (TAG_IMPLICIT_VR[key] || group === 0x0002) tags[key] = readStr(bytes, off, len);
          if (key === "0002,0010") {
            tsUid = tags[key];
            if (tsUid === "1.2.840.10008.1.2") explicit = false;
            else if (tsUid === "1.2.840.10008.1.2.2") throw new Error("This file is stored big-endian, which this viewer cannot open. Re-export it as little-endian DICOM.");
            else if (COMPRESSED_TS[tsUid] && !CODECS[tsUid]) throw new Error(unsupportedMessage(tsUid));
          }
          off += len;
        }

        const rows = Number(tags["0028,0010"] || 0);
        const cols = Number(tags["0028,0011"] || 0);
        const bits = Number(tags["0028,0100"] || 16);
        const bitsStored = Number(tags["0028,0101"] || bits) || bits;
        const signed = Number(tags["0028,0103"] || 0) === 1;
        const slope = parseFloat(tags["0028,1053"] || "1") || 1;
        const intercept = parseFloat(tags["0028,1052"] || "0") || 0;
        const samples = Math.max(1, Number(tags["0028,0002"] || 1));
        const planar = Number(tags["0028,0006"] || 0);
        const photometric = String(tags["0028,0004"] || "MONOCHROME2").trim().toUpperCase();
        const wcRaw = String(tags["0028,1050"] || "").split("\\")[0];
        const wwRaw = String(tags["0028,1051"] || "").split("\\")[0];
        const spRaw = String(tags["0028,0030"] || "").split("\\");
        const ippRaw = String(tags["0020,0032"] || "").split("\\");
        const count = rows * cols;
        if (!rows || !cols) throw new Error("This file has no image size in its header, so it cannot be drawn.");

        const colour = samples >= 3 && !/^MONOCHROME/.test(photometric);
        const nFramesHeader = Math.max(1, parseInt(String(tags["0028,0008"] || "1").trim(), 10) || 1);
        const nFrames = encapsulatedFrames ? Math.max(encapsulatedFrames.length, nFramesHeader) : nFramesHeader;
        const bytesPerSample = bits === 16 ? 2 : 1;
        const info = { rows, cols, bits, bitsStored, signed, samples, planar, photometric, tsUid, colour };

        function rangeOf(arr) {
          let mn = Infinity, mx = -Infinity;
          for (let i = 0; i < arr.length; i++) {
            const v = arr[i];
            if (v < mn) mn = v;
            if (v > mx) mx = v;
          }
          if (!isFinite(mn)) { mn = 0; mx = 1; }
          return [mn, mx];
        }

        /* Uncompressed frames: read the requested frame's slice of PixelData. */
        function readNativeFrame(i) {
          if (pixelOff < 0) throw new Error("This file has no image data in it.");
          const frameLen = count * samples * bytesPerSample;
          const base = pixelOff + i * frameLen;
          if (base + frameLen > pixelOff + pixelLen + 1 && base + frameLen > bytes.length) {
            throw new Error("This file is shorter than its own header says, so the image is incomplete.");
          }
          const sampleAt = (p) => {
            if (bits === 16) {
              const o = base + p * 2;
              return o + 1 < bytes.length ? (signed ? dv.getInt16(o, true) : dv.getUint16(o, true)) : 0;
            }
            if (bits === 8) {
              const o = base + p;
              return o < bytes.length ? (signed ? dv.getInt8(o) : dv.getUint8(o)) : 0;
            }
            throw new Error("This file uses " + bits + "-bit pixels, which this viewer cannot draw.");
          };
          if (colour) {
            const rgb = new Uint8ClampedArray(count * 3);
            const shift = bits === 16 ? 8 : 0;
            const isYbr = /^YBR/.test(photometric);
            const subsampled = photometric === "YBR_FULL_422" && bits === 8;
            for (let p = 0; p < count; p++) {
              let r, g, b;
              if (planar === 1) {
                const y0 = sampleAt(p) >> shift, y1 = sampleAt(count + p) >> shift, y2 = sampleAt(2 * count + p) >> shift;
                if (isYbr) { r = y0; g = y1; b = y2; ybrToRgb(r, g, b, rgb, p * 3); }
                else { rgb[p * 3] = y0; rgb[p * 3 + 1] = y1; rgb[p * 3 + 2] = y2; }
                continue;
              }
              if (subsampled) {
                // two pixels share one Cb/Cr pair: Y0 Y1 Cb Cr
                const q = p >> 1, within = p & 1;
                const o = base + q * 4;
                if (o + 3 >= bytes.length) break;
                const y = bytes[o + within], cb = bytes[o + 2], cr = bytes[o + 3];
                ybrToRgb(y, cb, cr, rgb, p * 3);
                continue;
              }
              const a = sampleAt(p * samples) >> shift;
              const c2 = sampleAt(p * samples + 1) >> shift;
              const c3 = sampleAt(p * samples + 2) >> shift;
              if (isYbr) { ybrToRgb(a, c2, c3, rgb, p * 3); }
              else { rgb[p * 3] = a; rgb[p * 3 + 1] = c2; rgb[p * 3 + 2] = c3; }
            }
            return { rgb: rgb, rows, cols };
          }
          const vals = new Float32Array(count);
          for (let p = 0; p < count; p++) vals[p] = sampleAt(p) * slope + intercept;
          const r = rangeOf(vals);
          return { vals: vals, rows, cols, min: r[0], max: r[1] };
        }

        async function decodeFrame(i) {
          const k = Math.max(0, Math.min(i | 0, nFrames - 1));
          if (encapsulatedFrames) {
            const frame = encapsulatedFrames[Math.min(k, encapsulatedFrames.length - 1)];
            const out = await CODECS[tsUid](frame, info);
            const f = { rows: out.rows || rows, cols: out.cols || cols };
            if (out.rgb) { f.rgb = out.rgb; return f; }
            const src = out.vals;
            const vals = new Float32Array(count);
            for (let p = 0; p < count; p++) vals[p] = src[p] * slope + intercept;
            const r = rangeOf(vals);
            f.vals = vals; f.min = r[0]; f.max = r[1];
            return f;
          }
          return readNativeFrame(k);
        }

        const cache = new Map();
        const first = await decodeFrame(0);
        cache.set(0, first);

        /* A series is windowed across the whole set, not across whichever frame happens to be
           first: sample up to five frames so the opening window shows the study, not one slice. */
        let gmin = first.vals ? first.min : 0, gmax = first.vals ? first.max : 255;
        if (!colour && nFrames > 1) {
          const step = Math.max(1, Math.floor((nFrames - 1) / 4));
          for (let k = step; k < nFrames; k += step) {
            try {
              const f = await decodeFrame(k);
              if (f.vals) { if (f.min < gmin) gmin = f.min; if (f.max > gmax) gmax = f.max; }
            } catch (e) { /* one unreadable frame should not stop the rest of the series opening */ }
          }
        }

        const autoWL = first.vals ? (gmin + gmax) / 2 : 128;
        const autoWW = first.vals ? Math.max(1, gmax - gmin) : 255;
        const ippZ = ippRaw.length >= 3 && !isNaN(+ippRaw[2]) ? +ippRaw[2] : null;
        const d = {
          rows, cols, frames: nFrames, colour,
          samples, planar, photometric,
          vals: first.vals || null, rgb: first.rgb || null,
          min: first.vals ? gmin : 0, max: first.vals ? gmax : 255,
          wl: wcRaw !== "" && !isNaN(+wcRaw) ? +wcRaw : autoWL,
          ww: wwRaw !== "" && !isNaN(+wwRaw) ? Math.max(1, +wwRaw) : autoWW,
          spacingY: spRaw[0] && !isNaN(+spRaw[0]) ? +spRaw[0] : null,
          spacingX: spRaw[1] && !isNaN(+spRaw[1]) ? +spRaw[1] : null,
          ippZ,
          instance: parseInt(tags["0020,0013"] || "0", 10) || 0,
          sliceLoc: parseFloat(tags["0020,1041"] || "0") || 0,
          invertPhotometric: photometric === "MONOCHROME1",
          meta: {
            modality: tags["0008,0060"] || "—",
            study: tags["0008,1030"] || "—",
            series: tags["0008,103e"] || "—",
            date: tags["0008,0020"] || "—",
            thickness: tags["0018,0050"] || "—",
            ts: COMPRESSED_TS[tsUid] || (tsUid === "1.2.840.10008.1.2" ? "Implicit VR LE" : "Explicit VR LE"),
            patientName: tags["0010,0010"] || "—",
            patientId: tags["0010,0020"] || "—",
            colour: colour ? photometric : "Greyscale"
          },
          frame: async function (i) {
            const k = Math.max(0, Math.min(i | 0, nFrames - 1));
            if (!cache.has(k)) cache.set(k, await decodeFrame(k));
            return cache.get(k);
          }
        };
        return d;
      }

  /* window and level, straight onto a canvas at the file's own resolution.
     Colour frames skip the grey ramp entirely and keep their own channels. */
  function render(canvas, d, wl, ww, frame) {
    if (!canvas || !d) return;
    const f = frame || d;
    const cols = f.cols || d.cols, rows = f.rows || d.rows;
    canvas.width = cols; canvas.height = rows;
    var ctx = canvas.getContext("2d"), img = ctx.createImageData(cols, rows);
    var out = img.data;
    if (f.rgb) {
      for (var p = 0, j = 0; p < cols * rows; p++, j += 4) {
        out[j] = f.rgb[p * 3]; out[j + 1] = f.rgb[p * 3 + 1]; out[j + 2] = f.rgb[p * 3 + 2]; out[j + 3] = 255;
      }
    } else {
      var src = f.vals || d.vals;
      var lo = wl - ww / 2, span = Math.max(1e-6, ww);
      for (var i = 0; i < src.length; i++) {
        var v = (src[i] - lo) / span;
        v = v < 0 ? 0 : v > 1 ? 1 : v;
        if (d.invertPhotometric) v = 1 - v;
        var g = (v * 255) | 0, q = i * 4;
        out[q] = out[q + 1] = out[q + 2] = g; out[q + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  window.RadiEyeDicom = { parse: parseDicom, render: render };
})();
