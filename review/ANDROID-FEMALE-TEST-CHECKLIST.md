# Android Real-Device Test Checklist — Female 3D Body (`rig=1`)

Run this checklist on at least one mid-range real Android phone (Chrome / WebView) before removing the conservative `rig=1` gate on the female body switch.

## Test Setup
- Serve the build over HTTPS (or local LAN server) and open `index.html?rig=1`.
- Device model: _________________ | Android version: ________ | RAM: ______ | Browser: ____________

## Pass / Fail Checks
- [ ] **Initial load:** Welcome screen opens cleanly; `"Enter the body"` button is fully tappable and unobstructed.
- [ ] **Switch to female model:** Switch sex inside the app with `rig=1` active; note load time: _____ sec.
- [ ] **Memory & stability:** No WebGL context loss, blank canvas, or tab reload/crash after rotating/zooming for 60 seconds.
- [ ] **Layers:** Skin, muscles, skeleton, organs, and vessels toggle cleanly on the female body.
- [ ] **Pose joystick:** Open Menu → *Positions and poses*; verify organ sheet closes automatically and joystick moves joints smoothly without overlapping text.
- [ ] **Quality switcher:** Toggle Low / Mid / High quality; verify FPS stays usable on Low/Mid.
- [ ] **Arabic RTL & Day/Night:** Switch EN → AR and Night → Day; verify layout remains aligned.
- [ ] **Offline reload:** Refresh once while offline after first load (service worker cache check).

## Release Gate Decision
- [ ] Safe to remove `rig=1` gate on Android
- [ ] Keep `rig=1` gate (reason): ______________________________________
- Tested by: ___________________ | Date: ____________
