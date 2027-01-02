# RadiEye (v400)

Educational anatomy and medical imaging. Not for clinical use.

- index.html: the main screen (3D body, search, X-ray sweep)
- app.html: tool screens, opened over the main screen
- dicom-viewer.html: local DICOM viewer
- pro-lab.html: RadiEye Pro Lab (Positioning & Beam Sim, Appropriateness Sim, SoS & Report Trainer, Shareable State, DICOM-to-3D Sync, Specialty Tracks, Timed OSCE/Viva)
- css/, js/, *.js, content/, data.json: tool code and content
- models/, assets/, fonts/, icons/, vendor/: media and libraries

Run: `python3 -m http.server 8000`, then open http://localhost:8000/
Credits and licences: ATTRIBUTION.md
