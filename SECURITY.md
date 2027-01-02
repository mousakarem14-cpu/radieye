# Security notes for RadiEye

## What the app does with data
- All progress, quiz answers and saved poses stay in the browser (`localStorage`). Nothing is sent to a server.
- Cloud sync (Firebase) is off until a config is set in `index.html`. When it is on, data is stored per user in Firestore, with the rules in `firestore.rules` (owner-only read and write, and a size limit on each document).
- The DICOM viewer runs entirely in the browser. Patient name and ID are hidden by default (the "Anonymized" switch is on). The file is never uploaded.
- The live content feed (`content/feed.json`) is only used when an article has `status: "editorially_checked"`, and every link must be `https://`. Organ lesson keys from the feed must match a real organ id.

## Escaping
- Every value written into HTML from data or from a file is passed through `esc()` (or `escHtml()` in the DICOM viewer). `tools/audit_app.py` checks the inline data and the scripts; review any new `innerHTML` line by hand.
- Imported pose files are limited to 512 KB and only known joint keys are read.

## Recommended headers when hosting (GitHub Pages cannot set headers, so this applies to a host that can)
```
Content-Security-Policy: default-src 'self'; img-src 'self' data: blob: https://commons.wikimedia.org; script-src 'self' 'unsafe-inline' 'unsafe-eval' blob:; style-src 'self' 'unsafe-inline'; connect-src 'self' https://www.gstatic.com https://*.googleapis.com https://*.firebaseio.com; frame-ancestors 'none'
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: geolocation=(), microphone=(), camera=()
```
`unsafe-eval` is needed by the Three.js build used here. Remove it when a build without eval is used.

## Reporting a problem
The feedback button in the app builds a report and opens it as a GitHub issue on the project page, in the user's own browser. There is no server and no mailbox, so nothing is stored on the site and no contact address is configured. Do not publish patient data or real identifiers in a report.
