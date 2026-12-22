# RadiEye Local DICOM Codecs (`vendor/dicom/`)

Everything runs 100% locally in the browser — no files are ever uploaded.

## Built-in Codecs (ready now, zero installs)
- **Uncompressed DICOM Part 10** (`1.2.840.10008.1.2` Implicit VR LE, `1.2.840.10008.1.2.1` Explicit VR LE)
- **RLE Lossless** (`1.2.840.10008.1.2.5`) — pure-JS PackBits decoder in `dicom-viewer.html`
- **JPEG Baseline (Process 1, 8-bit)** (`1.2.840.10008.1.2.4.50`) — native browser `createImageBitmap` decoder in `vendor/dicom/codec-loader.js`

## Optional WASM Adapters (for compressed 12/16-bit CT/MRI)
Place your chosen local decoder bundle in `vendor/dicom/` and register it with:

```js
window.registerRadiEyeDicomCodec("1.2.840.10008.1.2.4.90", "JPEG 2000 Lossless", async (frameBytes, info) => {
  // frameBytes: Uint8Array of the encapsulated DICOM frame
  // info: { rows, cols, bits, signed, tsUid }
  // return: Int16Array | Uint16Array | Uint8Array of length rows * cols
});
```

### Transfer Syntax UID Reference
| Transfer Syntax | UID |
|---|---|
| JPEG Lossless (Process 14) | `1.2.840.10008.1.2.4.57` |
| JPEG Lossless SV1 | `1.2.840.10008.1.2.4.70` |
| JPEG-LS Lossless | `1.2.840.10008.1.2.4.80` |
| JPEG-LS Near-Lossless | `1.2.840.10008.1.2.4.81` |
| JPEG 2000 Lossless | `1.2.840.10008.1.2.4.90` |
| JPEG 2000 | `1.2.840.10008.1.2.4.91` |

After adding a local decoder script, list it in `sw.js` (`CORE`), load it in `dicom-viewer.html` before the main viewer script, and bump `CACHE` in `sw.js`.
