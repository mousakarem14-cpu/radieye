/* RadiEye v232: DICOM on the one model.
   The reader is lifted unchanged from the local viewer (dicom-viewer.html), so the same files
   that open there open here: uncompressed implicit/explicit VR little endian, RLE lossless and
   JPEG baseline through the browser's own decoder. Nothing is uploaded; the file never leaves
   the device. This file is a reader and a renderer, not a second viewer: the tool panel draws
   one frame and the model stays the place the student works. */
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
      const TAG_IMPLICIT_VR = {
        "0008,0016":"UI","0008,0018":"UI","0008,0020":"DA","0008,0060":"CS","0008,1030":"LO","0008,103e":"LO",
        "0010,0010":"PN","0010,0020":"LO","0010,0030":"DA","0010,0040":"CS",
        "0018,0050":"DS","0020,0013":"IS","0020,0032":"DS","0020,0037":"DS","0020,1041":"DS",
        "0028,0002":"US","0028,0004":"CS","0028,0010":"US","0028,0011":"US","0028,0030":"DS",
        "0028,0100":"US","0028,0101":"US","0028,0103":"US","0028,1050":"DS","0028,1051":"DS",
        "0028,1052":"DS","0028,1053":"DS","7fe0,0010":"OW"
      };
      const dec = new TextDecoder("utf-8", { fatal: false });
      const readStr = (bytes, off, len) => dec.decode(bytes.subarray(off, off + len)).replace(/\0+$/g, "").trim();
      const escHtml = (x) => String(x == null ? "" : x).replace(/[<>&"']/g, (c) => ({ "<":"&lt;", ">":"&gt;", "&":"&amp;", '"':"&quot;", "'":"&#39;" }[c]));

      // Codec adapter registry: drop WASM/JS decoders into window.RADIEYE_DICOM_CODECS[tsUid] = (frameBytes, info) => TypedArray
      const CODECS = window.RADIEYE_DICOM_CODECS || (window.RADIEYE_DICOM_CODECS = {});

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

      // Built-in pure-JS decoder for DICOM RLE Lossless (1.2.840.10008.1.2.5)
      CODECS["1.2.840.10008.1.2.5"] = function decodeRLE(frameBytes, info) {
        const dv = new DataView(frameBytes.buffer, frameBytes.byteOffset, frameBytes.byteLength);
        if (frameBytes.byteLength < 64) throw new Error("Invalid RLE header (<64 bytes).");
        const numSegments = dv.getUint32(0, true);
        const count = info.rows * info.cols;
        const bytesPerSample = info.bits === 16 ? 2 : 1;
        if (numSegments < bytesPerSample) throw new Error("RLE segment count does not match BitsAllocated.");
        const offsets = [];
        for (let i = 0; i < Math.min(numSegments, 15); i++) offsets.push(dv.getUint32(4 + i * 4, true));
        offsets.push(frameBytes.byteLength);
        const segs = [];
        for (let s = 0; s < bytesPerSample; s++) {
          const start = offsets[s];
          const end = offsets[s + 1] || frameBytes.byteLength;
          segs.push(decodePackBits(frameBytes.subarray(start, end), count));
        }
        const rawBuf = new ArrayBuffer(count * bytesPerSample);
        const rawBytes = new Uint8Array(rawBuf);
        if (bytesPerSample === 2) {
          // DICOM RLE stores MSB in segment 0, LSB in segment 1; convert to little-endian Uint16/Int16
          for (let i = 0; i < count; i++) {
            rawBytes[i * 2] = segs[1][i];
            rawBytes[i * 2 + 1] = segs[0][i];
          }
          return info.signed ? new Int16Array(rawBuf) : new Uint16Array(rawBuf);
        }
        rawBytes.set(segs[0]);
        return info.signed ? new Int8Array(rawBuf) : rawBytes;
      };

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

      async function parseDicom(buffer) {
        const bytes = new Uint8Array(buffer);
        const dv = new DataView(buffer);
        if (bytes.length < 132 || readStr(bytes, 128, 4) !== "DICM") {
          throw new Error("Not a valid DICOM Part 10 file (missing DICM header).");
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
              if (!CODECS[tsUid]) {
                throw new Error(
                  `Compressed DICOM (${codecName}, UID ${tsUid}) needs a codec adapter registered on window.RADIEYE_DICOM_CODECS["${tsUid}"].`
                );
              }
              encapsulatedFrames = extractEncapsulatedFrames(bytes, dv, off);
              if (!encapsulatedFrames.length) throw new Error(`No encapsulated pixel frames found for ${codecName}.`);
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
            else if (tsUid === "1.2.840.10008.1.2.2") throw new Error("Explicit VR Big Endian is not supported.");
            else if (COMPRESSED_TS[tsUid] && !CODECS[tsUid]) {
              throw new Error(
                `Compressed DICOM (${COMPRESSED_TS[tsUid]}) requires a codec adapter registered on window.RADIEYE_DICOM_CODECS["${tsUid}"].`
              );
            }
          }
          off += len;
        }

        const rows = Number(tags["0028,0010"] || 0);
        const cols = Number(tags["0028,0011"] || 0);
        const bits = Number(tags["0028,0100"] || 16);
        const signed = Number(tags["0028,0103"] || 0) === 1;
        const slope = parseFloat(tags["0028,1053"] || "1") || 1;
        const intercept = parseFloat(tags["0028,1052"] || "0") || 0;
        const wcRaw = String(tags["0028,1050"] || "").split("\\")[0];
        const wwRaw = String(tags["0028,1051"] || "").split("\\")[0];
        const spRaw = String(tags["0028,0030"] || "").split("\\");
        const ippRaw = String(tags["0020,0032"] || "").split("\\");
        const count = rows * cols;
        if (!rows || !cols) throw new Error("Invalid Rows/Columns in DICOM header.");

        const vals = new Float32Array(count);
        let mn = Infinity, mx = -Infinity;

        if (encapsulatedFrames) {
          const decoded = await CODECS[tsUid](encapsulatedFrames[0], { rows, cols, bits, signed, tsUid });
          for (let i = 0; i < count; i++) {
            const v = decoded[i] * slope + intercept;
            vals[i] = v;
            if (v < mn) mn = v;
            if (v > mx) mx = v;
          }
        } else {
          if (pixelOff < 0) throw new Error("PixelData tag (7FE0,0010) not found.");
          for (let i = 0; i < count; i++) {
            let raw = 0;
            if (bits === 16) raw = signed ? dv.getInt16(pixelOff + i * 2, true) : dv.getUint16(pixelOff + i * 2, true);
            else if (bits === 8) raw = signed ? dv.getInt8(pixelOff + i) : dv.getUint8(pixelOff + i);
            else throw new Error("Unsupported BitsAllocated: " + bits);
            const v = raw * slope + intercept;
            vals[i] = v;
            if (v < mn) mn = v;
            if (v > mx) mx = v;
          }
        }

        const autoWL = (mn + mx) / 2;
        const autoWW = Math.max(1, mx - mn);
        const ippZ = ippRaw.length >= 3 && !isNaN(+ippRaw[2]) ? +ippRaw[2] : null;
        return {
          rows, cols, vals, min: mn, max: mx,
          wl: wcRaw !== "" && !isNaN(+wcRaw) ? +wcRaw : autoWL,
          ww: wwRaw !== "" && !isNaN(+wwRaw) ? Math.max(1, +wwRaw) : autoWW,
          spacingY: spRaw[0] && !isNaN(+spRaw[0]) ? +spRaw[0] : null,
          spacingX: spRaw[1] && !isNaN(+spRaw[1]) ? +spRaw[1] : null,
          ippZ,
          instance: parseInt(tags["0020,0013"] || "0", 10) || 0,
          sliceLoc: parseFloat(tags["0020,1041"] || "0") || 0,
          invertPhotometric: tags["0028,0004"] === "MONOCHROME1",
          meta: {
            modality: tags["0008,0060"] || "—",
            study: tags["0008,1030"] || "—",
            series: tags["0008,103e"] || "—",
            date: tags["0008,0020"] || "—",
            thickness: tags["0018,0050"] || "—",
            ts: COMPRESSED_TS[tsUid] || (tsUid === "1.2.840.10008.1.2" ? "Implicit VR LE" : "Explicit VR LE"),
            patientName: tags["0010,0010"] || "—",
            patientId: tags["0010,0020"] || "—"
          }
        };
      }

  /* window and level, straight onto a canvas at the file's own resolution */
  function render(canvas, d, wl, ww) {
    if (!canvas || !d) return;
    canvas.width = d.cols; canvas.height = d.rows;
    var ctx = canvas.getContext("2d"), img = ctx.createImageData(d.cols, d.rows);
    var lo = wl - ww / 2, hi = wl + ww / 2, span = Math.max(1e-6, hi - lo);
    for (var i = 0; i < d.vals.length; i++) {
      var v = (d.vals[i] - lo) / span;
      v = v < 0 ? 0 : v > 1 ? 1 : v;
      if (d.invertPhotometric) v = 1 - v;
      var g = (v * 255) | 0, j = i * 4;
      img.data[j] = img.data[j + 1] = img.data[j + 2] = g; img.data[j + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  window.RadiEyeDicom = { parse: parseDicom, render: render };
})();
